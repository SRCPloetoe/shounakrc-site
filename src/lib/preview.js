// Lets someone into a preview post once they've ticked the box in PreviewDialog.
// Kept only in memory and used up as the post opens (BlogPost.jsx), so reloading,
// leaving, or following a shared link all mean ticking it again.
//
// This is a notice, not a lock: the post's text is in the site's public files.

let allowed = null

export const allowPreview = (slug) => {
  allowed = slug
}
export const isPreviewAllowed = (slug) => allowed === slug
export const clearPreview = () => {
  allowed = null
}
