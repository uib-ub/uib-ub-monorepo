import { PiChatCircleText, PiInfo, PiQuestion } from 'react-icons/pi'

export const mediaArchiveLabel = 'Bilet- og lydarkiv'

export const helpLinks = [
  { href: '/help', label: 'Søketips', icon: PiQuestion },
  { href: '/info', label: 'Informasjon', icon: PiInfo },
  { href: 'https://dialog.uib.no/UIB-61', label: 'Tilbakemelding', icon: PiChatCircleText },
]

export const legalLinks = [
  { href: '/info/privacy', label: 'Personvern' },
  { href: '/info/license', label: 'Opphavsrett' },
  { href: 'https://uustatus.no/nn/erklaringer/publisert/075fa5bb-f135-4383-a4e2-0d60482e2042', label: 'Tilgjengelegheitserklæring' },
]
