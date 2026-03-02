import type { Core } from '@strapi/strapi';

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    try {
      // 1. Set Public Permissions so frontend can read
      const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
        where: { type: 'public' },
      });

      if (publicRole) {
        const permissionsToGrant = [
          'api::project.project.find',
          'api::project.project.findOne',
          'api::service.service.find',
          'api::service.service.findOne',
          'api::equipment.equipment.find',
          'api::equipment.equipment.findOne',
          'api::team-member.team-member.find',
          'api::team-member.team-member.findOne',
          'api::testimonial.testimonial.find',
          'api::testimonial.testimonial.findOne',
          'api::site-setting.site-setting.find',
        ];

        for (const action of permissionsToGrant) {
          const existingPermission = await strapi.db.query('plugin::users-permissions.permission').findOne({
            where: { role: publicRole.id, action },
          });

          if (!existingPermission) {
            await strapi.db.query('plugin::users-permissions.permission').create({
              data: { action, role: publicRole.id },
            });
          }
        }
        console.log('====== ✅ Public API permissions set up automatically ======');
      }

      // 2. Create Dummy Data (Project)
      const existingProject = await strapi.db.query('api::project.project').findOne();
      if (!existingProject) {
        await strapi.db.query('api::project.project').create({
          data: {
            title: 'CrispTV Launch Coverage',
            slug: 'crisptv-launch',
            short_summary: 'An incredible multi-camera live broadcast of the network launch featuring drone shots and VIP interviews.',
            event_date: new Date().toISOString().split('T')[0],
            featured: true,
            publishedAt: new Date(),
          },
        });
        console.log('====== ✅ Dummy Project created ======');
      }

      // 3. Create Dummy Data (Service)
      const existingService = await strapi.db.query('api::service.service').findOne();
      if (!existingService) {
        await strapi.db.query('api::service.service').create({
          data: {
            name: 'Live Event Streaming',
            slug: 'live-event-streaming',
            starting_price: 1500,
            featured: true,
            publishedAt: new Date(),
          },
        });
        console.log('====== ✅ Dummy Service created ======');
      }
      
    } catch (error) {
      console.error('Error during bootstrap:', error);
    }
  },
};
