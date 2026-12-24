import { mountLandmarkCoupons } from './preview'
import '../landmark/preview.css'

const root = document.getElementById('p23-root')
if (!root) throw new Error('P23 landmark coupon root missing')
const preview = mountLandmarkCoupons(root)
import.meta.hot?.dispose(() => preview.dispose())
