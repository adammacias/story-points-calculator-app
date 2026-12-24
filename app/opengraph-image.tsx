import { ImageResponse } from 'next/og'

export const alt = 'Calculadora de Story Points: incerteza e complexidade viram pontos'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const POINTS = [1, 2, 3, 5, 8, 13, 20, 40, 100]

const getColor = (points: number) => (points >= 13 ? '#fecaca' : '#bbf7d0')

export default function OpengraphImage() {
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
        <div style={{ fontSize: 76 }}>Calculadora de Story Points</div>
        <div style={{ marginTop: 20, fontSize: 34, color: '#4b5563' }}>
          Ajuste incerteza e complexidade e descubra o tamanho da tarefa.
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
    size
  )
}
