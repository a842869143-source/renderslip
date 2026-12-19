export function getCover(illustration, count, devices) {
  const scene = illustration
    .toString()
    .replace('<svg ', '<svg width="620" height="300" x="560" y="144" ')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="Arial, DejaVu Sans, sans-serif">' +
    '<rect width="1200" height="630" fill="#f2f6ff"/><path fill="#2951eb" d="M75 83h55v16a7 7 0 0 0 0 14v16H75v-16a7 7 0 0 0 0-14Z"/><path fill="white" d="M95 94v24l17-12Z"/>' +
    '<text x="143" y="121" font-size="43" font-weight="bold" fill="#14274c">RenderSlip</text>' +
    '<g font-weight="bold" font-size="73" fill="#14274c" letter-spacing="-3"><text x="70" y="262">Can my GPU</text><text x="70" y="348">render it?</text></g>' +
    '<text x="75" y="421" font-size="31" fill="#3a5380">Real AI video benchmarks</text>' +
    scene +
    '<path d="M75 491h1050" stroke="#adbfeb" stroke-width="3" stroke-dasharray="12 8"/>' +
    '<text x="75" y="554" fill="#2549d4" font-size="28" font-weight="600">' +
    count +
    ' records  /  ' +
    devices +
    ' GPU setups</text>' +
    '<text x="1125" y="554" text-anchor="end" fill="#3a5380" font-size="27">H3, Wan, LTX, HunyuanVideo</text></svg>'
  )
}
