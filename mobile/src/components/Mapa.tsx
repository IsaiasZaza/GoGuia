import { useMemo } from "react";
import { Linking, View } from "react-native";
import { WebView } from "react-native-webview";
import type { Parada } from "../services/dominio";
import { colors } from "../theme";
import { Botao } from "./ui";

const PADRAO: Parada[] = [
  { nome: "Ponto de encontro", lat: -15.7975, lng: -47.8825 },
  { nome: "Parada intermediária", lat: -15.7908, lng: -47.8895 },
  { nome: "Destino", lat: -15.7835, lng: -47.9124 },
];

export function Mapa({ paradas }: { paradas?: Parada[] }) {
  const pontos = paradas && paradas.length >= 2 ? paradas : PADRAO;
  const html = useMemo(() => {
    const json = JSON.stringify(pontos);
    return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{height:100%;margin:0}</style></head>
<body><div id="map"></div>
<script>
const pontos = ${json};
const map = L.map('map').setView([pontos[0].lat, pontos[0].lng], 13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
const latlngs = pontos.map((p, i) => {
  const cor = i === 0 ? 'green' : i === pontos.length - 1 ? 'red' : 'blue';
  L.circleMarker([p.lat, p.lng], { radius: 8, color: cor, fillColor: cor, fillOpacity: 0.9 })
    .addTo(map).bindPopup(p.nome || ('Parada ' + (i + 1)));
  return [p.lat, p.lng];
});
map.fitBounds(latlngs, { padding: [24, 24] });
const coords = pontos.map((p) => p.lng + ',' + p.lat).join(';');
fetch('https://router.project-osrm.org/route/v1/driving/' + coords + '?overview=full&geometries=geojson')
  .then((r) => r.json())
  .then((data) => {
    const rota = data && data.routes && data.routes[0];
    if (!rota) return;
    L.geoJSON(rota.geometry, { style: { color: '#F47B2A', weight: 6, opacity: 0.85 } }).addTo(map);
  }).catch(() => {});
</script></body></html>`;
  }, [pontos]);

  const abrirMapas = () => {
    const destino = pontos[pontos.length - 1];
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${destino.lat},${destino.lng}`);
  };

  return (
    <View style={{ gap: 10 }}>
      <View style={{ height: 280, borderRadius: 20, overflow: "hidden", backgroundColor: colors.navySoft }}>
        <WebView originWhitelist={["*"]} source={{ html }} />
      </View>
      <Botao titulo="Abrir no Google Maps" icone="navigate-outline" variante="outline" onPress={abrirMapas} />
    </View>
  );
}
