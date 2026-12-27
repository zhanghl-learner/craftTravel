import { mountVegetationV1 } from './preview'
import './preview.css'

const root = document.getElementById('p23-root')
if (!root) throw new Error('P23 Vegetation preview root missing')
const preview = new URLSearchParams(location.search).has('manual') ? null : mountVegetationV1(root)
import.meta.hot?.dispose(() => preview?.dispose())
