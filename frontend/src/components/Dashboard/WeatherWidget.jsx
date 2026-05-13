import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { systemAPI } from '../../services/api'
import { getWeatherIcon } from '../../utils/formatters'
import CornerBrackets from '../HUD/CornerBrackets'

export default function WeatherWidget() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['weather'],
    queryFn: () => systemAPI.weather().then((r) => r.data),
    refetchInterval: 600_000, // every 10 minutes
    retry: 1,
  })

  if (isLoading) {
    return (
      <div className="panel relative p-4 flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  if (error || data?.error) {
    return (
      <div className="panel relative p-4 flex flex-col items-center justify-center text-center">
        <div className="text-xs text-blue-400/30">WEATHER UNAVAILABLE</div>
        <div className="text-xs text-blue-400/20 mt-1">Configure WEATHER_API_KEY</div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel relative p-4"
    >
      <CornerBrackets />
      <div className="text-xs text-blue-400/50 tracking-widest mb-2">WEATHER</div>

      <div className="flex items-start gap-3">
        <div className="text-4xl">{getWeatherIcon(data?.icon)}</div>
        <div>
          <div
            className="text-3xl font-mono font-bold"
            style={{ color: '#00d4ff', textShadow: '0 0 10px rgba(0,212,255,0.5)' }}
          >
            {data?.temperature}°
          </div>
          <div className="text-xs text-blue-300/60">{data?.description}</div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-blue-400/40">CITY </span>
          <span className="text-blue-200">{data?.city}</span>
        </div>
        <div>
          <span className="text-blue-400/40">FEELS </span>
          <span className="text-blue-200">{data?.feels_like}°</span>
        </div>
        <div>
          <span className="text-blue-400/40">HUMID </span>
          <span className="text-blue-200">{data?.humidity}%</span>
        </div>
        <div>
          <span className="text-blue-400/40">WIND </span>
          <span className="text-blue-200">{data?.wind_speed} m/s</span>
        </div>
      </div>
    </motion.div>
  )
}
