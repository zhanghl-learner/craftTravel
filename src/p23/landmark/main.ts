import { mountLandmarkPreview } from './preview'
import './preview.css'

const root = document.getElementById('p23-root')
if (!root) throw new Error('P23 preview root missing')
const preview = mountLandmarkPreview(root)
import.meta.hot?.dispose(() => preview.dispose())
