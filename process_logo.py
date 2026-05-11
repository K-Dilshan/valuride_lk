import sys
try:
    from PIL import Image
    import numpy as np
except ImportError:
    print("Pillow/Numpy not installed")
    sys.exit(1)

def make_transparent(input_path, output_path, tolerance=30):
    try:
        img = Image.open(input_path).convert("RGBA")
        data = np.array(img)
        
        # Get background color from top-left pixel
        bg_color = data[0, 0, :3]
        
        # Calculate distance of all pixels from bg_color
        r, g, b, a = data[:,:,0], data[:,:,1], data[:,:,2], data[:,:,3]
        
        # Euclidean distance
        dist = np.sqrt(np.square(r - bg_color[0]) + np.square(g - bg_color[1]) + np.square(b - bg_color[2]))
        
        # Create mask based on tolerance
        mask = dist < tolerance
        
        # Set alpha to 0 for background pixels
        data[mask, 3] = 0
        
        new_img = Image.fromarray(data)
        new_img.save(output_path, "PNG")
        print("Success")
    except Exception as e:
        print(f"Error: {e}")

make_transparent("frontend/assests/logo.png", "frontend/public/logo-transparent.png")
