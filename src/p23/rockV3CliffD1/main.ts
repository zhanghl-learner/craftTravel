import './preview.css'
import { mountCliffD1 } from './preview'

const host = document.getElementById('p23-root')
if (!host) throw new Error('Missing D1 preview root')
if (!new URLSearchParams(location.search).has('manual')) mountCliffD1(host)
