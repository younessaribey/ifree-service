/**
 * IMEI Check Services Configuration
 * 
 * This file contains the configuration for different iFreeiCloud API services.
 * Each service has its own ID, name, description, and credit cost.
 * You can add more services to this file as needed.
 */

const services = [
  {
    id: 0,
    name: 'Test Service',
    description: 'Test IMEI check service (uses dummy IMEI)',
    creditCost: 1,
    endpoint: 'https://api.ifreeicloud.co.uk'
  },
  {
    id: 131,
    name: 'iCloud Lock Status',
    description: 'Check if a device is iCloud locked or clean',
    creditCost: 2,
    endpoint: 'https://api.ifreeicloud.co.uk'
  },
  {
    id: 2,
    name: 'Device Details',
    description: 'Get detailed information about the device',
    creditCost: 3,
    endpoint: 'https://api.ifreeicloud.co.uk'
  },
  {
    id: 3,
    name: 'Premium Check',
    description: 'Full device history and status information',
    creditCost: 5,
    endpoint: 'https://api.ifreeicloud.co.uk'
  }
];

/**
 * Get service by ID
 * @param {Number} id - Service ID 
 * @returns {Object|null} Service object or null if not found
 */
const getServiceById = (id) => {
  return services.find(service => service.id === Number(id)) || null;
};

/**
 * Get all services
 * @returns {Array} Array of service objects
 */
const getAllServices = () => {
  return services;
};

/**
 * Get credit cost for a service
 * @param {Number} id - Service ID
 * @returns {Number} Credit cost or 1 if service not found
 */
const getServiceCost = (id) => {
  const service = getServiceById(id);
  return service ? service.creditCost : 1;
};

module.exports = {
  services,
  getServiceById,
  getAllServices,
  getServiceCost
};
