import { mountArchitectureReview } from './preview'
import '../landmark/preview.css'

const root = document.getElementById('p23-root')
if (!root) throw new Error('P23 architecture review root missing')
const preview = mountArchitectureReview(root)
import.meta.hot?.dispose(() => preview.dispose())
