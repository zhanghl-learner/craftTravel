import { mountLandmarkPreview } from '../landmark/preview'
import '../landmark/preview.css'
const root = document.getElementById('p23-root')
if (!root) throw new Error('P23 craft sample root missing')
const preview = mountLandmarkPreview(root, { sample: true })
import.meta.hot?.dispose(() => preview.dispose())
