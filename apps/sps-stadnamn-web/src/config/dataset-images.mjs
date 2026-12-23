// Keep the image optimiser allowlist limited to the files used in the catalogue.
function commonsImage(path, width, height, title) {
  const file = path.split('/').pop()
  return {
    img: `https://upload.wikimedia.org/wikipedia/commons/${path}`,
    imageSize: { width, height },
    imageUrl: { name: title, url: `https://commons.wikimedia.org/wiki/File:${file}` },
  }
}

// “Logo i farger” on https://sprakradet.no/om-sprakradet/presse/last-ned-logo/
export const sprakradetLogo = 'https://sprakradet.no/wp-content/uploads/sprakradet_logo.png'

export const datasetImages = {
  m1904: commonsImage('2/20/URN_NBN_no-nb_digifoto_NF_W_14995.jpg', 3144, 2440, 'Viul hovedgård (1913)'),
  n50: commonsImage('e/e0/Kart_og_kompass_%288181920459%29.jpg', 4288, 2848, 'Kart og kompass (2012)'),
  sf1972: commonsImage('8/81/Posthuset_%281972%29.jpg', 3260, 2158, 'Posthuset (1972)'),
}
