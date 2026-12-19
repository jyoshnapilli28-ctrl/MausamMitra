import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudSunRain,
  CloudMoonRain,
  HelpCircle,
} from 'lucide-react';

interface WeatherConditionProps {
  code?: number | null;
  isDay?: number | null;
}

export function getWeatherCondition(
  code?: number | null,
  isDay?: number | null
) {
  const night = isDay === 0;
  const day = isDay === 1;

  switch (code) {
    case 0:
      return {
        label: 'Clear sky',
        Icon: night ? Moon : day ? Sun : HelpCircle,
      };

    case 1:
      return {
        label: 'Mainly clear',
        Icon: night ? CloudMoon : day ? CloudSun : Cloud,
      };

    case 2:
      return {
        label: 'Partly cloudy',
        Icon: night ? CloudMoon : day ? CloudSun : Cloud,
      };

    case 3:
      return { label: 'Overcast', Icon: Cloud };

    case 45:
    case 48:
      return { label: 'Fog', Icon: CloudFog };

    case 51:
    case 53:
    case 55:
      return { label: 'Drizzle', Icon: CloudDrizzle };

    case 56:
    case 57:
      return {
        label: 'Freezing drizzle',
        Icon: CloudDrizzle,
      };

    case 61:
    case 63:
    case 65:
      return { label: 'Rain', Icon: CloudRain };

    case 66:
    case 67:
      return { label: 'Freezing rain', Icon: CloudRain };

    case 71:
    case 73:
    case 75:
    case 77:
      return { label: 'Snowfall', Icon: CloudSnow };

    case 80:
    case 81:
    case 82:
      return {
        label: 'Rain showers',
        Icon: night ? CloudMoonRain : day ? CloudSunRain : CloudRain,
      };

    case 85:
    case 86:
      return { label: 'Snow showers', Icon: CloudSnow };

    case 95:
      return {
        label: 'Thunderstorm',
        Icon: CloudLightning,
      };

    case 96:
    case 99:
      return {
        label: 'Thunderstorm with hail',
        Icon: CloudLightning,
      };

    default:
      return {
        label: 'Condition unavailable',
        Icon: HelpCircle,
      };
  }
}

export function WeatherCondition({
  code,
  isDay,
}: WeatherConditionProps) {
  const { label, Icon } = getWeatherCondition(code, isDay);

  return (
    <div className="flex flex-col items-center gap-3">
      <Icon
        size={68}
        strokeWidth={1.4}
        className="text-amber-300"
        aria-hidden="true"
      />
      <span className="text-sm font-semibold text-white">
        {label}
      </span>
    </div>
  );
}
