#!/bin/bash

SOURCE_DIR="/Users/anthonycho/Library/CloudStorage/Dropbox/Obsidian Vault/10_Projects"
DEST_DIR="/Users/anthonycho/Documents/GitHub"

# Function to check if directory is a git repo and has uncommitted changes
check_git_status() {
    local dir="$1"
    if [ -d "$dir/.git" ]; then
        cd "$dir"
        if [ -n "$(git status --porcelain)" ]; then
            echo "Committing changes in $dir"
            git add .
            git commit -m "Auto-commit before migration"
        fi
        cd - > /dev/null
    fi
}

# Iterate through directories in source
for dir in "$SOURCE_DIR"/*/; do
    if [ -d "$dir" ]; then
        dirname=$(basename "$dir")
        # Skip if it's not a project directory (you can customize this filter)
        if [[ "$dirname" != ".DS_Store" && "$dirname" != ".kilocode" && "$dirname" != ".vscode" ]]; then
            echo "Processing $dirname"
            check_git_status "$dir"
            cp -r "$dir" "$DEST_DIR/"
        fi
    fi
done

echo "Migration completed."