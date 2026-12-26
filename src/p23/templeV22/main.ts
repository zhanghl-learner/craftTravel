import { mountTempleV22 } from './preview'
import '../landmark/preview.css'

const root = document.getElementById('p23-root')
if (!root) throw new Error('P23 Temple V2 preview root missing')
const preview = mountTempleV22(root)
import.meta.hot?.dispose(() => preview.dispose())
