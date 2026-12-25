/*
 * Projects shown in the Projects panel.
 *
 * Hovering (or selecting) a project in the list shows its preview:
 * pictures / video, a short description, highlights, role, year and tags.
 *
 * media: the first item is shown first. Each item is one of
 *   { type: 'image', src, thumb, alt }
 *   { type: 'video', src, poster, alt }         - an .mp4 in static/ (an optional
 *                                                 .webm with the same name is used first)
 *   { type: 'youtube', id, poster, alt }        - id from the YouTube link
 * Images live in static/projects/<project>/ (full size + -thumb versions).
 */

export type Media =
	| { type: 'image'; src: string; thumb: string; alt: string }
	| { type: 'video'; src: string; poster: string; alt: string }
	| { type: 'youtube'; id: string; poster: string; alt: string };

export type Project = {
	slug: string; // used in the link: /#projects/<slug>
	title: string;
	tagline?: string;
	role?: string;
	year?: string;
	description?: string;
	highlights?: string[];
	tags?: string[];
	media?: Media[];
};

const img = (project: string, name: string, alt: string): Media => ({
	type: 'image',
	src: `/projects/${project}/${name}.jpg`,
	thumb: `/projects/${project}/${name}-thumb.jpg`,
	alt
});

export const projects: Project[] = [
	{
		slug: 'nemesis',
		title: 'NEMESIS',
		tagline: "USC ARC's flagship heavyweight BattleBots robot.",
		role: 'Drivetrain Co-Lead & Secretary · USC ARC',
		year: '2026',
		description:
			"ARC's flagship heavyweight: a 249.8 lb hammersaw built to compete professionally in BattleBots. As drivetrain co-lead, I work on the four-wheel drivetrain from gearing and analysis through machining, assembly and testing, and I help run the club as secretary.",
		highlights: [
			'Co-lead the drivetrain for Nemesis Mk2, a four-wheel, 40 HP drivetrain; diagnosed the first version\'s top speed and wheel slip and helped regear it for more speed and better traction',
			'Ran FEA on the redesigned aluminum bellypan and used IMU data to evaluate the robot\'s magnetic downforce',
			'Designed wheel hubs in SolidWorks, programmed the CAM and machined them on a CNC mill, then cast urethane tires in 3D-printed molds',
			'Helped secure ARC\'s first official BattleBots win, a judges\' decision over 325 lb superheavyweight Witch Doctor at Proving Grounds 2026, after a full drivetrain and electronics redesign',
			'Coordinate the PLANTS program, training new members in CAD, soldering and engineering design'
		],
		tags: [
			'Drivetrain Design',
			'Gear Ratio Selection',
			'SolidWorks',
			'CAD Design',
			'Computer Aided Manufacturing (CAM)',
			'CNC Machining',
			'Ansys FEA',
			'IMU Data Analysis',
			'Part Drawings',
			'Design for Excellence (DFX)',
			'Hydraulic Press Broaching',
			'Waterjet Cutting',
			'Lathe',
			'Mill',
			'Bandsaw',
			'VytaFlex Casting',
			'Manufacturing Processes',
			'Combat Robotics',
			'Technical Training',
			'Team Leadership'
		],
		media: [
			img('nemesis', 'hero', 'Nemesis, a black and red hammersaw combat robot'),
			{
				type: 'youtube',
				id: 'Quz0lhr2ee4',
				poster: '/projects/nemesis/hero-thumb.jpg',
				alt: 'Nemesis trailer'
			},
			{
				type: 'video',
				src: '/projects/nemesis/arena-drive.mp4',
				poster: '/projects/nemesis/arena-drive-poster.jpg',
				alt: 'Nemesis driving in the BattleBots arena'
			},
			{
				type: 'video',
				src: '/projects/nemesis/drivetrain-test.mp4',
				poster: '/projects/nemesis/drivetrain-test-poster.jpg',
				alt: 'Drivetrain test on the bench with the wheels spinning'
			},
			img('nemesis', 'pit-drivetrain', 'Working on the drivetrain and wiring in the BattleBots pits'),
			img('nemesis', 'hubs', 'Machined aluminum drivetrain hubs'),
			img('nemesis', 'press', 'Pressing a part on the hydraulic press in the shop'),
			img('nemesis', 'printed-parts', '3D-printed parts for Nemesis'),
			img('nemesis', 'chassis', 'Nemesis chassis opened up during the build'),
			img('nemesis', 'team-battlebots', 'USC ARC team with Nemesis on the BattleBots stage'),
			img('nemesis', 'battlebots-stage', 'The BattleBots stage lit in purple'),
			img('nemesis', 'plants-1', 'ARC members working at tables outdoors'),
			img('nemesis', 'campus-night', 'ARC members gathered at the Viterbi tables in the evening'),
			img('nemesis', 'plants-2', 'Group photo of ARC members')
		]
	},
	{
		slug: 'manta-ray-drone',
		title: 'Underwater Manta Ray Drone',
		tagline: 'Biomimetic manta-ray robot for underwater search and rescue.',
		role: 'Mechanical Engineering Intern · Bedrock Ocean Exploration',
		year: '2025',
		description:
			'A manta ray–inspired robot built to find disaster survivors in aquatic and debris-filled environments. I designed and tested its flexible fin propulsion and helped integrate its sensing hardware. The spin-around and fin-stroke videos use a simplified model recreated from the CAD.',
		highlights: [
			'Developed and tested biomimetic fin propulsion, designing flexible fins with a carbon fiber spar, TPU ribs and a cast silicone skin',
			'Iterated the silicone wing molds until the castings came out free of air bubbles',
			'Evaluated fin performance with Ansys fluid flow (CFD) simulations and water tests',
			'Integrated thermal imaging and sonar into the prototypes for real-time survivor detection, working on a small cross-functional team',
			'Supported autonomous navigation development and documented performance and design improvements'
		],
		tags: [
			'Biomimetic Design',
			'Soft Robotics',
			'Silicone Casting',
			'Mold Design',
			'Carbon Fiber',
			'TPU',
			'CAD Design',
			'Ansys CFD',
			'Sensor Integration',
			'Thermal Imaging',
			'Sonar',
			'Prototyping & Testing',
			'Cross-functional Collaboration'
		],
		media: [
			img('manta-ray', 'cad-full', 'CAD render of the manta ray drone with the body opened up'),
			{
				type: 'video',
				src: '/projects/manta-ray/turntable.mp4',
				poster: '/projects/manta-ray/turntable-poster.jpg',
				alt: 'Spin-around of the manta ray robot model'
			},
			{
				type: 'video',
				src: '/projects/manta-ray/fin-simulation.mp4',
				poster: '/projects/manta-ray/fin-simulation-poster.jpg',
				alt: 'Kinematic simulation of the fins flapping in a travelling wave'
			},
			img('manta-ray', 'model', 'Model of the manta ray robot with translucent fins showing the ribs and spar'),
			img('manta-ray', 'cad-fin', 'CAD render of a fin with internal ribs'),
			img('manta-ray', 'cad-body', 'CAD section view of the body and its electronics'),
			img('manta-ray', 'tank-test', 'Prototype being prepared for a water test'),
			img('manta-ray', 'silicone-pour', 'Pouring silicone into a fin mold')
		]
	},
	{
		slug: 'dragonfly-drone',
		title: 'Odonata EnviroScout',
		tagline: 'Dragonfly-inspired drone for environmental surveys.',
		role: 'Personal Project · Concept Design',
		year: '2026',
		description:
			'A concept quadcopter for mapping vegetation health, canopy height and air quality. Its arms and propellers borrow their structure from dragonfly wings, and I kept only the features I could back with research and my own stiffness checks. Modeled parametrically in Python (CadQuery) with AI assistance and exported to SolidWorks.',
		highlights: [
			'Designed a quadcopter for environmental surveys, with a 420 mm motor diagonal, four 228 mm ducted propellers and a gimbal carrying multispectral, thermal and LiDAR sensors',
			'Shaped each arm as a tapered V-section carbon fiber tube with dragonfly-wing venation: cells grow from root to tip, and solid veins act as crack stops',
			'Added a nodus-inspired breakaway joint so each rotor can fold back on a side impact and spring back',
			'Modeled propellers with a dragonfly-forewing outline and pleated blade sections, running in ducts with a 1.5 mm tip gap',
			'Designed a full load path from motor to frame: each arm tip is pinned into a motor pod that carries the motor plate, and each root is pinned into a clamp block bolted between two carbon plates',
			'Gave each duct a saddle on its arm and three wake struts to the motor pod, keeping every support clear of the spinning motor',
			'Checked arm stiffness and resonance with a beam model built from the CAD, then ran a full-assembly check so every part is attached and nothing overlaps'
		],
		tags: [
			'Biomimetic Design',
			'Parametric CAD',
			'CadQuery (Python)',
			'SolidWorks',
			'Propeller Design',
			'Ducted Rotor Design',
			'Structural Analysis',
			'Carbon Fiber Design',
			'Design for Manufacturing',
			'Environmental Sensing'
		],
		media: [
			img('dragonfly-drone', 'iso', 'SolidWorks view of the drone with rose-pink ducts, dragonfly-wing propellers and venated arms'),
			img('dragonfly-drone', 'underside', 'Underside view showing the arm clamps, landing skids, sensor gimbal and air probe'),
			img('dragonfly-drone', 'chassis', 'Close-up of the chassis with the strapped battery, arm clamp blocks and motor pods'),
			img('dragonfly-drone', 'top', 'Top view of the drone with ducts, struts and arms')
		]
	},
	{
		slug: 'openarm-v1-casing',
		title: 'OPENARM V1 Casing',
		tagline: 'Bimanual robotic arms with real-time AI teleoperation.',
		role: 'Hardware Engineering Intern · DeepAware AI (YC)',
		year: '2026',
		description:
			'At DeepAware AI, I assembled, calibrated and deployed OpenArm bimanual robotic arms for customers, and developed teleoperation between leader and follower arms with AI-driven control.',
		highlights: [
			'Assembled, calibrated and deployed OpenArm robotic arms across two hardware generations (V1 and V2), working through design constraints so builds met customer specs',
			'Developed real-time teleoperation between leader and follower arms with AI-driven control, supporting customer demos and setups',
			'Served as the technical link between vendors and customers, translating requirements into build specifications',
			'Presented OpenArm\'s teleoperation architecture to robotics and AI startups at a Bay Area data summit'
		],
		tags: [
			'Robotic Arm Assembly',
			'Calibration',
			'Teleoperation',
			'AI-Integrated Controls',
			'CAD Review',
			'Troubleshooting',
			'Requirements Gathering',
			'Vendor & Customer Liaison',
			'Technical Presentation'
		],
		media: [
			{
				type: 'video',
				src: '/projects/openarm/demo.mp4',
				poster: '/projects/openarm/demo-poster.jpg',
				alt: 'OpenArm bimanual arms moving on a stand'
			},
			img('openarm', 'cad', 'OpenArm CAD model open in a viewer'),
			img('openarm', 'teleop-camera', 'Teleoperation camera view on a laptop'),
			img('openarm', 'arm-unboxing', 'Robotic arm joints and controller unpacked from a shipping box'),
			img('openarm', 'arm-case', 'Robotic arm packed in foam inside a hard case'),
			{
				type: 'video',
				src: '/projects/openarm/quadruped-demo.mp4',
				poster: '/projects/openarm/quadruped-demo-poster.jpg',
				alt: 'Quadruped robot walking during a demo'
			}
		]
	},
	{
		slug: 'ev-battery-jig',
		title: 'Transportable EV Battery Jig',
		tagline: 'Portable test jig and enclosure for EV battery testing.',
		role: 'Hardware Engineer Intern · Liminal Insights',
		year: '2024',
		description:
			'Design, build and validation of a transportable EV battery test jig: an aluminum test rig paired with a portable enclosure for sensor panels and cabling, used in semi-automated testing.',
		highlights: [
			'Designed and built two versions of a transportable EV battery test jig, refining the second with CAD, simulation, rapid prototyping and DFX',
			'Ran a measurement repeatability study across battery cells, using ANOVA to separate cell-to-cell differences from measurement variation',
			'Built and tested components for semi-automated processes, using root cause analysis to trace sources of variation',
			'Documented designs and process improvements to support system validation'
		],
		tags: [
			'Mechanical Design',
			'CAD Design',
			'Design for Excellence (DFX)',
			'Rapid Prototyping',
			'Simulation',
			'Build & Assembly',
			'Testing & Validation',
			'ANOVA',
			'Root Cause Analysis (RCA)',
			'Manufacturing Processes',
			'Engineering Documentation'
		],
		media: [
			img('ev-battery-jig', 'enclosure', 'Transportable enclosure with two sensor panels and cabling'),
			img('ev-battery-jig', 'test-rig', 'Aluminum manufacturing test rig'),
			img('ev-battery-jig', 'test-rig-top', 'Test rig seen from above'),
			img('ev-battery-jig', 'wiring', 'Cable routing inside the enclosure'),
			img('ev-battery-jig', 'sensor-panel', 'Sensor panel with connectors attached')
		]
	},
	{
		slug: 'taiyaki-lamp',
		title: 'Taiyaki Lamp',
		tagline: 'My first 3D modeling project: a fish-shaped light.',
		role: '3D Modeling',
		year: '',
		description:
			'A taiyaki-shaped lamp, modeled in CAD and built into working lights.',
		highlights: [
			'Modeled the complete lamp form in CAD, including the body, fin and surface detailing',
			'Took the design from CAD model to working, illuminated prototypes'
		],
		tags: [
			'3D Modeling',
			'CAD Design',
			'Product Design',
			'Prototyping'
		],
		media: [
			img('taiyaki', 'lamps', 'Two lit taiyaki-shaped lamps'),
			img('taiyaki', 'cad', 'CAD model of the taiyaki lamp')
		]
	}
];
