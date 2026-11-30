HERONEON_YT — MINECRAFT SKINS GALLERY

WHAT'S INCLUDED
- A dedicated /skins page and navigation link
- Search by skin name, description, or category
- 20 / 50 / 100 skins per page
- Pagination
- Click a skin to open a larger interactive 3D viewer
- Download the original PNG from the preview

ADD A SKIN
1. Put the original Minecraft skin PNG in: public/skins/
   Example: public/skins/blue-knight.png
2. Open data/skins.json and add an object inside the array, like this:

[
  {
    "id": "blue-knight",
    "name": "Blue Knight",
    "description": "A blue-themed knight skin.",
    "category": "Fantasy",
    "image": "/skins/blue-knight.png",
    "preview": "/skins/blue-knight.png"
  }
]

3. For more skins, separate each object with a comma.
4. Commit the PNG and JSON changes to GitHub. Vercel will redeploy automatically.

IMPORTANT
- Use a standard Minecraft skin PNG (64x64 or 64x32).
- Keep the image path beginning with /skins/ and make sure the filename matches exactly.
- The original image is used for the PNG download.
- The gallery is empty until you add at least one skin.
- Keep YOUTUBE_API_KEY only in Vercel Environment Variables. Never add it to the source code.
