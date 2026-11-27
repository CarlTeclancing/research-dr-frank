const siteNavigation = [
  { label: 'Home', to: '/' },
  { label: 'Research', to: '/research' },
  { label: 'Researchers', to: '/researchers' },
  { label: 'Activities', to: '/activities' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
];

export const pageDefaults = {
  home: {
    title: 'The Architecture of Unbroken Reality',
    meta_description:
      'CoReCe - Pioneering research in continuum science and engineering',
    content: {
      hero: {
        title: 'The Architecture of Unbroken Reality',
        subtitle: 'Continuum Research Center',
        description:
          "CoReCe is a pioneering scientific institution dedicated to exploring the fundamental nature of continuous reality. We bridge theoretical frameworks with experimental methodologies to advance humanity's understanding of the universe at every scale.",
        primary_cta_label: 'Explore Research ->',
        primary_cta_link: '/research',
        secondary_cta_label: 'About CoReCe',
        secondary_cta_link: '/about',
      },
      stats: [
        { value: '30+', label: 'Active Projects', icon: 'projects' },
        { value: '12', label: 'Countries', icon: 'countries' },
        { value: '180+', label: 'Publications', icon: 'publications' },
        { value: '12', label: 'Researchers', icon: 'researchers' },
      ],
      domains_section: {
        title: 'Fields of Investigation',
        description:
          'Pioneering research across multiple domains of continuum science',
      },
      domains: [
        {
          title: 'Fundamental Continuum Science',
          description:
            'Exploring the mathematical foundations that govern continuous systems across all scales of reality.',
          color: '#2b9348',
          bg: '#e7f6ec',
          icon: '[]',
        },
        {
          title: 'Continuum Engineering',
          description:
            'Applying continuum principles to engineer novel solutions for complex real-world challenges.',
          color: '#2b9348',
          bg: '#e7f6ec',
          icon: '<>',
        },
        {
          title: 'Computational Methods',
          description:
            'Developing cutting-edge numerical and computational techniques for modeling continuum phenomena.',
          color: '#2b9348',
          bg: '#e7f6ec',
          icon: '()',
        },
      ],
      services_section: {
        title: 'Our Services',
        description: 'Comprehensive solutions for scientific challenges',
        cta_label: 'View All Services ->',
        cta_link: '/services',
      },
      services: [
        {
          title: 'Research Consulting',
          description:
            'Expert guidance on continuum mechanics, fluid dynamics, and materials science.',
          icon: '()',
          color: '#2b9348',
        },
        {
          title: 'Data Analysis',
          description:
            'Advanced computational analysis of complex continuous systems.',
          icon: '[]',
          color: '#2b9348',
        },
        {
          title: 'Technical Training',
          description:
            'Specialized workshops on continuum theory and applications.',
          icon: '<>',
          color: '#2b9348',
        },
        {
          title: 'Collaborative Research',
          description:
            'Joint research partnerships with academic and industry leaders.',
          icon: '{}',
          color: '#2b9348',
        },
      ],
      news_section: {
        title: 'Research News',
        description: 'Latest discoveries and publications',
        cta_label: 'All Publications ->',
        cta_link: '/research',
      },
      cta: {
        title: 'Ready to Collaborate?',
        description:
          "Join us at the frontier of continuum science. Whether you're a researcher, engineer, or institution - let's advance knowledge together.",
        primary_label: 'Start a Conversation',
        primary_link: '/contact',
        secondary_label: 'View Our Research',
        secondary_link: '/research',
      },
    },
  },
  about: {
    title: 'About CoReCe',
    meta_description: "Learn about CoReCe's vision, mission, and core values",
    content: {
      hero: {
        title: 'Who We Are',
        description:
          'The Continuum Research Center - where rigorous science meets bold imagination.',
      },
      vision:
        "To be the world's foremost center for continuum research, unlocking the hidden architecture of reality through rigorous scientific inquiry and transformative innovation.",
      mission:
        'We advance human knowledge by investigating the continuous nature of physical systems - from quantum fields to cosmic structures - and translate our discoveries into technologies that benefit society.',
      values_section_title: 'Core Values',
      values: [
        {
          title: 'Scientific Rigor',
          description:
            'We uphold the highest standards of research integrity, reproducibility, and methodological precision.',
          color: '#2b9348',
          bg: '#dcfce7',
          icon: '()',
        },
        {
          title: 'Intellectual Courage',
          description:
            'We pursue unconventional ideas and challenge established paradigms when evidence demands it.',
          color: '#2b9348',
          bg: '#ddf0e8',
          icon: '<>',
        },
        {
          title: 'Collaborative Spirit',
          description:
            'Breakthrough discoveries emerge from diverse minds working toward shared goals.',
          color: '#2b9348',
          bg: '#e7f6ec',
          icon: '[]',
        },
        {
          title: 'Open Knowledge',
          description:
            'We are committed to open science, sharing our findings freely with the global community.',
          color: '#2b9348',
          bg: '#e7f6ec',
          icon: '{}',
        },
        {
          title: 'Ethical Research',
          description:
            'We conduct all research with deep consideration for societal and environmental implications.',
          color: '#2b9348',
          bg: '#dcfce7',
          icon: '!!',
        },
      ],
      leadership_title: 'Research Leadership',
    },
  },
  research: {
    title: 'Research Domains',
    meta_description: 'Explore CoReCe research domains and latest publications',
    content: {
      hero: {
        title: 'Research Domains',
        description:
          "Three interconnected pillars form the foundation of CoReCe's scientific program.",
      },
      domains: [
        {
          title: 'Fundamental Continuum Science',
          heads: ['Dr. Mbieda Petmegni Duplex'],
          color: '#2b9348',
          bg: '#dcfce7',
          description:
            'At the heart of CoReCe lies the investigation of continuous physical systems at their most fundamental level. Our researchers explore field theories, fluid dynamics, solid mechanics, and thermodynamics.',
          topics: [
            'Continuum Field Theory',
            'Non-linear Elasticity',
            'Thermodynamic Continua',
            'Relativistic Fluid Dynamics',
            'Quantum-Classical Interface',
          ],
        },
        {
          title: 'Continuum Engineering',
          heads: ['Dr. Deussom Eric'],
          color: '#2b9348',
          bg: '#ddf0e8',
          description:
            'Our engineering division applies continuum principles to solve real-world challenges in materials science, structural analysis, biomechanics, and aerospace.',
          topics: [
            'Smart Materials Design',
            'Bio-inspired Structures',
            'Fluid-Structure Interaction',
            'Multi-scale Mechanics',
            'Topology Optimization',
          ],
        },
        {
          title: 'Computational Continuum Methods',
          heads: ['Dr. Djomo Thierry'],
          color: '#2b9348',
          bg: '#e7f6ec',
          description:
            'From high-order finite element methods to machine-learning accelerated simulation, we push the boundary of what can be computed.',
          topics: [
            'High-Order FEM',
            'Meshfree Methods',
            'ML-Enhanced Simulation',
            'Adaptive Algorithms',
            'Uncertainty Quantification',
          ],
        },
      ],
      latest_research_title: 'Latest Research',
    },
  },
  services: {
    title: 'Comprehensive Research Solutions',
    meta_description:
      'Scientific consulting, simulation, training, and collaboration services from CoReCe',
    content: {
      hero: {
        title: 'Comprehensive Research Solutions',
        description:
          'End-to-end scientific services from consulting and simulation to training and collaborative research partnerships.',
      },
      services: [
        {
          icon: '()',
          title: 'Research Consulting',
          color: '#2b9348',
          bg: '#dcfce7',
          short: 'Expert guidance for complex scientific challenges.',
          coordinator: 'Dr. Mbieda Petmegni Duplex',
          description:
            'Our senior researchers provide in-depth consulting for projects in continuum mechanics, fluid dynamics, materials science, and related fields.',
          features: [
            'Project scoping & planning',
            'Theoretical framework development',
            'Experimental design support',
            'Results interpretation',
            'Technical report writing',
          ],
          process: [
            {
              step: '01',
              title: 'Project Definition & Scoping',
              description:
                'We meet with your team to understand objectives, constraints, and success criteria, defining the exact scope of consulting engagement.',
            },
            {
              step: '02',
              title: 'Literature & State-of-Art Review',
              description:
                'Our researchers conduct comprehensive review of existing literature and cutting-edge methodologies relevant to your challenge.',
            },
            {
              step: '03',
              title: 'Theoretical Framework Development',
              description:
                'We develop tailored theoretical frameworks and mathematical models addressing your specific scientific questions.',
            },
            {
              step: '04',
              title: 'Technical Guidance & Support',
              description:
                'Ongoing consultation supporting your team through experimental design, computational setup, and methodology refinement.',
            },
            {
              step: '05',
              title: 'Results Interpretation & Analysis',
              description:
                'Expert analysis of your findings, identifying patterns, validating conclusions, and contextualizing results within broader research landscape.',
            },
            {
              step: '06',
              title: 'Comprehensive Technical Documentation',
              description:
                'Detailed reports, white papers, or publications capturing methodology, findings, and recommendations for future work.',
            },
          ],
        },
        {
          icon: '[]',
          title: 'Data Analysis & Simulation',
          color: '#2b9348',
          bg: '#dcfce7',
          short: 'Transform raw data into scientific insight.',
          coordinator: 'Dr. Djomo Thierry',
          description:
            'From large-scale simulations to statistical analysis, our computational team leverages cutting-edge methods to extract maximum insight from your data.',
          features: [
            'High-fidelity numerical simulation',
            'Statistical data analysis',
            'Uncertainty quantification',
            'Visualization & reporting',
            'Model validation',
          ],
          process: [
            {
              step: '01',
              title: 'Data Assessment & Quality Control',
              description:
                'We evaluate your dataset, identify gaps, check for anomalies, and prepare data for analysis using rigorous QA protocols.',
            },
            {
              step: '02',
              title: 'Analysis Strategy Development',
              description:
                'Custom design of statistical and computational approaches tailored to your data characteristics and research questions.',
            },
            {
              step: '03',
              title: 'High-Performance Simulation',
              description:
                'Execution of large-scale finite element, CFD, or molecular dynamics simulations on HPC infrastructure for rigorous results.',
            },
            {
              step: '04',
              title: 'Statistical Analysis & Validation',
              description:
                'Advanced statistical techniques including uncertainty quantification, sensitivity analysis, and rigorous hypothesis testing.',
            },
            {
              step: '05',
              title: 'Results Visualization & Interpretation',
              description:
                'Professional visualizations, interactive dashboards, and detailed interpretation of findings in context of your research goals.',
            },
            {
              step: '06',
              title: 'Deliverables & Technical Training',
              description:
                'Complete analysis reports, code/scripts for reproducibility, and training sessions to empower your team with new methodologies.',
            },
          ],
        },
      ],
      cta: {
        title: 'Need a Custom Solution?',
        description:
          'Our team will design a tailored research strategy for your unique scientific challenges.',
        label: 'Get Started',
        link: '/contact',
      },
    },
  },
  contact: {
    title: 'Get In Touch',
    meta_description:
      'Contact CoReCe for research collaboration, consulting, and media inquiries',
    content: {
      hero: {
        title: 'Get In Touch',
        description:
          "Whether you're interested in collaboration, consulting, or learning more about our work - we'd love to hear from you.",
      },
      info_title: 'Contact Information',
      info_description: 'Our team typically responds within 2 business days.',
      contact_items: [
        {
          label: 'General Inquiries',
          value: 'info@corece.org',
          color: '#2b9348',
          bg: '#dcfce7',
          icon: '[@]',
        },
        {
          label: 'Research Partnerships',
          value: 'research@corece.org',
          color: '#2b9348',
          bg: '#ddf0e8',
          icon: '[R]',
        },
        {
          label: 'Press & Media',
          value: 'press@corece.org',
          color: '#2b9348',
          bg: '#e7f6ec',
          icon: '[P]',
        },
      ],
      highlight: {
        title: 'Research Collaboration',
        description:
          'Include your institution, project scope, and timeline in your message for faster routing.',
      },
      form_title: 'Send a Message',
      success_title: 'Message Sent!',
      success_message: "Thank you, {name}. We'll be in touch shortly.",
      resend_label: 'Send Another',
      submit_label: 'Send Message ->',
      submitting_label: 'Sending...',
    },
  },
  researchers: {
    title: 'Our Researchers',
    meta_description: 'Meet the researchers driving CoReCe forward',
    content: {
      hero: {
        title: 'Our Researchers',
        description:
          'Meet the brilliant minds driving continuum research forward at CoReCe.',
      },
      empty_state: 'No researchers found.',
      error_state: 'Failed to load researchers. Please try again later.',
      profile_cta: 'View Profile',
    },
  },
  site: {
    title: 'Site Settings',
    meta_description: 'Shared site settings for navigation and footer content',
    content: {
      navigation: siteNavigation,
      contact_button_label: 'Contact Us',
      footer: {
        description:
          'Continuum Research Center - Advancing the frontiers of science through rigorous inquiry and innovation.',
        domains: [
          'Fundamental Continuum Science',
          'Continuum Engineering',
          'Computational Methods',
          'Applied Research',
        ],
        copyright_label:
          'Continuum Research Center (CoReCe). All rights reserved.',
        signature: 'CONTINUUM / RESEARCH / CENTER',
      },
    },
  },
  activities: {
    title: 'Our Activities',
    meta_description: 'Explore events, activities, and moments from CoReCe.',
    content: {
      hero: {
        title: 'Our Activities',
        description:
          'Discover our events, initiatives, and activities at CoReCe.',
        banner_image: '',
      },
      upcoming_section: {
        title: 'Upcoming Events',
        description: 'Explore our upcoming events and activities.',
      },
      gallery_section: {
        title: 'Activity Gallery',
        description: 'Explore moments captured from our events and activities.',
        empty_state: 'No activity photographs available yet.',
        cta_label: 'View Event',
      },
    },
  },
};

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function deepMerge(baseValue, overrideValue) {
  if (Array.isArray(baseValue)) {
    return Array.isArray(overrideValue) ? overrideValue : baseValue;
  }

  if (isObject(baseValue)) {
    const overrideObject = isObject(overrideValue) ? overrideValue : {};
    const merged = { ...baseValue };

    Object.keys(overrideObject).forEach((key) => {
      merged[key] = key in baseValue
        ? deepMerge(baseValue[key], overrideObject[key])
        : overrideObject[key];
    });

    return merged;
  }

  return overrideValue !== undefined && overrideValue !== null && overrideValue !== ''
    ? overrideValue
    : baseValue;
}

export function getDefaultPage(name) {
  return pageDefaults[name] || { title: '', meta_description: '', content: {} };
}
