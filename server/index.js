const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { createClient } = require('@supabase/supabase-js');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase Init
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// File Upload Config
const upload = multer({ dest: 'uploads/' });

// --- Auth Routes ---

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        // Hashing logic mirrors Python's hashlib.sha256(password.encode()).hexdigest()
        const crypto = require('crypto');
        const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

        const { data, error } = await supabase
            .from('admins')
            .select('*')
            .eq('username', username)
            .single();

        if (error || !data) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        if (data.password_hash === passwordHash) {
            return res.json({ success: true, user: { username: data.username } });
        } else {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// --- Members Routes ---

app.get('/api/members', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('image_data_extraction')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/members', async (req, res) => {
    try {
        const { name, toa, payment, mode } = req.body;
        // Basic validation
        if (!name) return res.status(400).json({ error: 'Name is required' });

        const newMember = {
            name,
            toa,
            payment: parseFloat(payment) || 0,
            mode,
            // created_at is handled by DB or we can send it
            created_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('image_data_extraction')
            .insert([newMember])
            .select();

        if (error) throw error;
        res.json({ success: true, member: data[0] });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/members/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, toa, payment, mode } = req.body;

        const updateData = {
            name,
            toa,
            payment: parseFloat(payment) || 0,
            mode,
            updated_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('image_data_extraction')
            .update(updateData)
            .eq('id', id)
            .select();

        if (error) throw error;
        res.json({ success: true, member: data[0] });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/members/:id', async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`[DELETE] Request received for ID: ${id}`);

        const { error, count } = await supabase
            .from('image_data_extraction')
            .delete({ count: 'exact' })
            .eq('id', id);

        if (error) {
            console.error('[DELETE] Supabase Error:', error);
            throw error;
        }

        console.log(`[DELETE] Success. Rows deleted:`, count); // count might be null depending on return setting

        res.json({ success: true });

    } catch (err) {
        console.error('[DELETE] Exception:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// --- Image Processing Route ---

app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No image uploaded' });
    }

    const imagePath = req.file.path;
    // Path to python wrapper
    const wrapperPath = path.join(__dirname, '..', 'python-services', 'wrapper.py');

    // Check if python is in env, otherwise fallback to 'python' or 'python3'
    // Since user has python installed (running streamlit), 'python' should work.
    const pythonProcess = spawn('python', [wrapperPath, imagePath]);

    let dataString = '';
    let errorString = '';

    pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        errorString += data.toString();
    });

    pythonProcess.on('close', (code) => {
        // Clean up uploaded file
        fs.unlink(imagePath, (err) => {
            if (err) console.error('Failed to delete temp file:', err);
        });

        if (code !== 0) {
            console.error('Python script error:', errorString);
            return res.status(500).json({ error: 'Image processing failed', details: errorString });
        }

        try {
            const results = JSON.parse(dataString);
            if (results.error) {
                return res.status(500).json({ error: results.error });
            }
            res.json({ success: true, data: results });
        } catch (e) {
            console.error('JSON parse error:', e, dataString);
            res.status(500).json({ error: 'Failed to parse processing results' });
        }
    });
});

// --- Deployment Logic ---
// Unconditional during development, but essential for production
// Serve static assets from client/dist
app.use(express.static(path.join(__dirname, '../client/dist')));

// Catch-all route to serve React app for non-API requests
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist', 'index.html'));
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
