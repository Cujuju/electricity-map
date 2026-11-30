import { Map as MapIcon, Orbit as OrbitIcon, Shell } from 'lucide-solid';

export const LENSES = [
  {
    id: 'atlas' as const,
    number: '01',
    name: 'Electric atlas',
    short: 'Atlas',
    icon: MapIcon,
    subtitle: 'The geography of a kilowatt-hour.',
    description: 'A country shaped by the price of power. Higher prices lift states off the map.',
    encoding: 'Elevation + color = price',
    tag: 'GEOGRAPHIC RELIEF',
  },
  {
    id: 'orbit' as const,
    number: '02',
    name: 'Price constellation',
    short: 'Constellation',
    icon: OrbitIcon,
    subtitle: 'Every state, in its own orbit.',
    description: 'A new solar system of electricity. Expensive power drifts toward the outer edge.',
    encoding: 'Distance = price · area = sales',
    tag: 'RADIAL CONSTELLATION',
  },
  {
    id: 'spiral' as const,
    number: '03',
    name: 'Time machine',
    short: 'Time spiral',
    icon: Shell,
    subtitle: 'The current keeps moving.',
    description:
      'Eleven years of electricity, wound into a spiral. Follow a state alongside the nation.',
    encoding: 'Outward = time · color + area = price',
    tag: 'CHRONOLOGICAL SPIRAL',
  },
];
