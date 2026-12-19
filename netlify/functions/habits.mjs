import {getStore} from '@netlify/blobs'
import {tracker} from '../../lib/browser.mjs'
export default async function(req){
 return tracker(req,getStore({name:'rhythm',consistency:'strong'}))
}
