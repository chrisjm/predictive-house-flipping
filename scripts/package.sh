#!/bin/bash
set -e  # Exit on any error

# Credit: Claude Sonnet 4.5 with edits

echo "🎁 Starting package process..."

PROJECT_NAME="team84-house-flipping"
TEMP_DIR=".package-temp"
OUTPUT_FILE="${PROJECT_NAME}.zip"

# Clean up any previous packaging attempts
if [ -d "$TEMP_DIR" ]; then
    echo "🧹 Cleaning up previous packaging directory..."
    rm -rf "$TEMP_DIR"
fi

if [ -f "$OUTPUT_FILE" ]; then
    echo "🧹 Removing previous package..."
    rm "$OUTPUT_FILE"
fi

# Create temporary directory
echo "📁 Creating temporary directory..."
mkdir -p "$TEMP_DIR/$PROJECT_NAME"

# Copy project files (excluding what we don't need)
echo "📋 Copying project files..."
rsync -av \
    --exclude='.git' \
    --exclude='node_modules' \
    --exclude='.svelte-kit' \
    --exclude='build' \
    --exclude='.DS_Store' \
    --exclude='Thumbs.db' \
    --exclude='video_v4.mp4' \
    --exclude='.env' \
    --exclude='.env.*' \
    --exclude="$TEMP_DIR" \
    --exclude="$OUTPUT_FILE" \
    --exclude='*.log' \
    ./ "$TEMP_DIR/$PROJECT_NAME/"

# Create the zip file
echo "🗜️  Creating zip file..."
cd "$TEMP_DIR"
zip -r "../$OUTPUT_FILE" "$PROJECT_NAME" -q
cd ..

# Clean up temp directory
echo "🧹 Cleaning up..."
rm -rf "$TEMP_DIR"

# Get file size
FILE_SIZE=$(du -h "$OUTPUT_FILE" | cut -f1)

echo ""
echo "✅ Package created successfully!"
echo "📦 File: $OUTPUT_FILE"
echo "📊 Size: $FILE_SIZE"
echo ""
echo "The package is ready for distribution."

