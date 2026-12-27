import './preview.css'
import { mountRockV2G1 } from './preview'

const host = document.getElementById('p23-root')
if (!host) throw new Error('Missing G1 preview root')
if (!new URLSearchParams(location.search).has('manual')) mountRockV2G1(host)
