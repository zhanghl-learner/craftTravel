import { mountVegetationV11 } from './preview'
import './preview.css'

const root = document.getElementById('p23-root')
if (!root) throw new Error('P23 Vegetation preview root missing')
const preview = new URLSearchParams(location.search).has('manual') ? null : mountVegetationV11(root)
import.meta.hot?.dispose(() => preview?.dispose())
