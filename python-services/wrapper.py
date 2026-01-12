import sys
import json
import os
import io
import contextlib

# Suppress stdout from imported modules to avoid polluting JSON output
@contextlib.contextmanager
def suppress_stdout():
    with open(os.devnull, 'w') as devnull:
        old_stdout = sys.stdout
        sys.stdout = devnull
        try:
            yield
        finally:
            sys.stdout = old_stdout

try:
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No image path provided"}))
        sys.exit(1)

    image_path = sys.argv[1]

    # Import the extraction function from the existing script
    # We use suppress_stdout because the original script might print logs/info
    with suppress_stdout():
        from Final_bni_data_extraction import extract_data_from_image

    # Run extraction
    # The original script returns a pandas DataFrame
    df = extract_data_from_image(image_path)
    
    # Convert DataFrame to JSON
    # 'records' orientation gives a list of dicts: [{col1: val1}, {col1: val2}]
    result = df.to_dict(orient='records')
    
    # Print ONLY the JSON result to stdout
    print(json.dumps(result))

except Exception as e:
    # If any error occurs, print it as a JSON error object
    print(json.dumps({"error": str(e)}))
    sys.exit(1)
