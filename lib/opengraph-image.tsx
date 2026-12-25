import { ImageResponse } from 'next/og'

import { DICTIONARIES, Locale } from './i18n'

const POINTS = [1, 2, 3, 5, 8, 13, 20, 40, 100]

const getColor = (points: number) => (points >= 13 ? '#fecaca' : '#bbf7d0')

export const renderOpengraphImage = (locale: Locale) => {
  const { title, tagline } = DICTIONARIES[locale]

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: '#ffffff',
          color: '#111827',
        }}
      >
        <div style={{ fontSize: 76 }}>{title}</div>
        <div style={{ marginTop: 20, fontSize: 34, color: '#4b5563' }}>
          {tagline}
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 72 }}>
          {POINTS.map((points) => (
            <div
              key={points}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 100,
                height: 100,
                borderRadius: 20,
                fontSize: 42,
                background: getColor(points),
              }}
            >
              {points}
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
