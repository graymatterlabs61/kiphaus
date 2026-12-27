import { TileLayer } from "react-leaflet"
import "leaflet/dist/leaflet.css"

/** Street map under every Kiphaus map. Colours are set in globals.css. */
export function MapTiles() {
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
  )
}
