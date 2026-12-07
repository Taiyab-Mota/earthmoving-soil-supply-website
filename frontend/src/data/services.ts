import type { IconName } from '../components/SiteChrome'

export type Service = {
  id: string
  slug: string
  title: string
  isActive: boolean
  shortDescription: string
  image: string
  imageAlt: string
  icon: IconName
  intro: string
  details: string
  benefits: string[]
  considerations: string[]
}

export const services: Service[] = [
  {
    id: 'soil-excavation-loading',
    slug: 'soil-excavation',
    title: 'Soil Excavation & Loading',
    isActive: true,
    shortDescription: 'Excavation and loading of soil using suitable earthmoving equipment.',
    image: 'https://images.pexels.com/photos/5328418/pexels-photo-5328418.jpeg?auto=compress&cs=tinysrgb&w=1100',
    imageAlt: 'Excavator transferring soil into a dump truck at a worksite',
    icon: 'excavator',
    intro: 'Discuss excavation and soil loading support for your construction or site preparation work.',
    details: 'Earthmoving & Soil Supply Services can help coordinate soil excavation and loading requirements around your site, the material involved, and the transportation arrangement. Share the scope and location so the practical details can be discussed.',
    benefits: ['Excavation and loading coordination', 'Discuss suitable equipment for the site', 'Coordinate loading with soil transportation'],
    considerations: ['Site access and working conditions', 'Material type and approximate quantity', 'Loading and delivery location requirements'],
  },
  {
    id: 'soil-transportation',
    slug: 'soil-transportation',
    title: 'Soil Transportation',
    isActive: true,
    shortDescription: 'Transportation of soil to customer locations using trucks and dumpers.',
    image: 'https://images.pexels.com/photos/31543703/pexels-photo-31543703.jpeg?auto=compress&cs=tinysrgb&w=1100',
    imageAlt: 'Dumper truck transporting and unloading soil at an earthworks site',
    icon: 'truck',
    intro: 'Coordinate soil transportation based on your material quantity, destination, and site requirements.',
    details: 'Whether soil is being moved to a plot or a construction site, delivery planning starts with the details. Discuss the approximate quantity, delivery location, access conditions, and timing so availability and transport arrangements can be reviewed.',
    benefits: ['Discuss truck or dumper requirements', 'Plan delivery around the destination site', 'Coordinate transportation with soil supply or filling work'],
    considerations: ['Delivery location and site access', 'Approximate quantity or number of loads', 'Preferred delivery timing and availability'],
  },
  {
    id: 'jcb-earthmoving',
    slug: 'jcb-earthmoving',
    title: 'JCB & Earthmoving',
    isActive: false,
    shortDescription: 'Earthmoving and excavation support for site preparation requirements.',
    image: 'https://images.pexels.com/photos/38520000/pexels-photo-38520000.jpeg?auto=compress&cs=tinysrgb&w=1100',
    imageAlt: 'Yellow excavator operating on a soil construction site',
    icon: 'layers',
    intro: 'Get practical earthmoving and excavation support for preparing your site.',
    details: 'JCB and earthmoving work can support soil movement, excavation, and general site preparation. Describe the current site condition and the work you need to complete to discuss suitable equipment and coordination.',
    benefits: ['Excavation and soil movement support', 'Discuss JCB or excavator needs', 'Coordinate work with filling and leveling requirements'],
    considerations: ['Plot size and current ground condition', 'Required earthmoving or excavation scope', 'Equipment access and working area'],
  },
  {
    id: 'land-filling-leveling',
    slug: 'land-filling-leveling',
    title: 'Land Filling & Leveling',
    isActive: false,
    shortDescription: 'Soil filling and ground leveling for plots and construction sites.',
    image: 'https://images.pexels.com/photos/13340293/pexels-photo-13340293.jpeg?auto=compress&cs=tinysrgb&w=1100',
    imageAlt: 'Bulldozers leveling soil across a construction site',
    icon: 'site',
    intro: 'Plan soil filling and ground leveling around the conditions and requirements of your plot.',
    details: 'Land filling and leveling require coordination between the site condition, material requirement, and delivery arrangement. Share the plot location and intended work so filling support and practical next steps can be discussed.',
    benefits: ['Soil delivery coordination for filling', 'Discuss leveling needs for the plot', 'Plan material movement around site access'],
    considerations: ['Site condition and approximate area', 'Filling depth or material quantity estimate', 'Access for delivery vehicles and equipment'],
  },
]
