import mongoose from 'mongoose';
import { User, IUser } from '../models/User';
import { Event, IEvent } from '../models/Event';
import { Registration } from '../models/Registration';
import { connectDB, disconnectDB } from '../config/db';

export const seedDatabase = async (disconnectWhenDone: boolean = true) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }

    console.log('[Seed] Clearing existing collections...');
    await Registration.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});

    console.log('[Seed] Creating seed users...');
    // Create Users (Password will be automatically hashed by pre-save hook)
    const user1 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'USER'
    });

    const user2 = await User.create({
      name: 'Sarah Jenkins',
      email: 'sarah@example.com',
      password: 'password123',
      role: 'USER'
    });

    const user3 = await User.create({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'password123',
      role: 'USER'
    });

    const organizer = await User.create({
      name: 'TechEvents Foundation',
      email: 'organizer@example.com',
      password: 'password123',
      role: 'ORGANIZER'
    });

    const admin = await User.create({
      name: 'Platform Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'ADMIN'
    });

    console.log('[Seed] Creating seed events...');
    // Create Events
    const event1 = await Event.create({
      title: 'Tech Fest 2026: AI & Cloud Horizon',
      description:
        'Join the largest technology convention of the year featuring keynote speeches from industry leaders, hands-on AI demonstrations, cloud architecture workshops, and networking with top engineers.',
      category: 'Technology',
      date: '2026-09-15',
      startTime: '09:00',
      endTime: '17:30',
      venue: 'Grand Tech Auditorium, Building A',
      location: 'Silicon Innovation Campus, Tech City',
      organizer: organizer._id,
      capacity: 150,
      registrationCount: 0,
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop&q=80',
      status: 'UPCOMING'
    });

    const event2 = await Event.create({
      title: 'Global Hackathon 2026: Code for Future',
      description:
        'A 24-hour sprint to build groundbreaking web and mobile solutions. Win prizes, collaborate with peers, and showcase your skills to tech company scouts and mentors.',
      category: 'Hackathon',
      date: '2026-09-22',
      startTime: '10:00',
      endTime: '18:00',
      venue: 'Innovation Hub, 3rd Floor Lab',
      location: 'Tech Valley Centre, Innovation District',
      organizer: organizer._id,
      capacity: 60,
      registrationCount: 0,
      image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1000&auto=format&fit=crop&q=80',
      status: 'UPCOMING'
    });

    const event3 = await Event.create({
      title: 'Full-Stack TypeScript & React Deep Dive',
      description:
        'An intensive masterclass covering advanced React patterns, TypeScript architecture, state management, full-stack API integration, and high-performance frontend practices.',
      category: 'Workshop',
      date: '2026-10-05',
      startTime: '13:00',
      endTime: '17:00',
      venue: 'Seminar Hall 204',
      location: 'University Science Block',
      organizer: organizer._id,
      capacity: 40,
      registrationCount: 0,
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop&q=80',
      status: 'UPCOMING'
    });

    const event4 = await Event.create({
      title: 'Inter-University Cultural Gala & Music Fest',
      description:
        'Experience an evening of acoustic performances, theatrical showcases, cultural dances, and indie band showcases by students and guest artists from across the region.',
      category: 'Cultural',
      date: '2026-10-18',
      startTime: '18:00',
      endTime: '22:30',
      venue: 'Open Air Amphitheatre',
      location: 'Central Campus Gardens',
      organizer: organizer._id,
      capacity: 250,
      registrationCount: 0,
      image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000&auto=format&fit=crop&q=80',
      status: 'UPCOMING'
    });

    const event5 = await Event.create({
      title: 'Annual Sports Championship: Track & Field',
      description:
        'Cheer for and participate in regional track and field events including 100m sprint, relay, long jump, badminton, and basketball tournaments.',
      category: 'Sports',
      date: '2026-11-02',
      startTime: '08:30',
      endTime: '16:00',
      venue: 'University Sports Stadium & Arena',
      location: 'Athletic Sports Complex',
      organizer: organizer._id,
      capacity: 100,
      registrationCount: 0,
      image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000&auto=format&fit=crop&q=80',
      status: 'UPCOMING'
    });

    const event6 = await Event.create({
      title: 'UI/UX Design Systems Masterclass',
      description:
        'Learn the secrets behind world-class digital design systems. We will explore token architectures, accessible contrast, Figma component libraries, and interactive micro-animations.',
      category: 'Workshop',
      date: '2026-11-15',
      startTime: '14:00',
      endTime: '18:00',
      venue: 'Design Studio 101',
      location: 'Creative Arts Center',
      organizer: admin._id,
      capacity: 35,
      registrationCount: 0,
      image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1000&auto=format&fit=crop&q=80',
      status: 'UPCOMING'
    });

    console.log('[Seed] Creating seed registrations...');
    // Seed Registrations
    await Registration.create({
      user: user1._id,
      event: event1._id,
      registrationDate: new Date(Date.now() - 86400000 * 2),
      status: 'REGISTERED'
    });
    event1.registrationCount += 1;
    await event1.save();

    await Registration.create({
      user: user1._id,
      event: event2._id,
      registrationDate: new Date(Date.now() - 86400000),
      status: 'REGISTERED'
    });
    event2.registrationCount += 1;
    await event2.save();

    await Registration.create({
      user: user2._id,
      event: event1._id,
      registrationDate: new Date(Date.now() - 86400000 * 3),
      status: 'REGISTERED'
    });
    event1.registrationCount += 1;
    await event1.save();

    await Registration.create({
      user: user2._id,
      event: event3._id,
      registrationDate: new Date(Date.now() - 86400000 * 4),
      status: 'REGISTERED'
    });
    event3.registrationCount += 1;
    await event3.save();

    // Sample cancelled registration for user1
    await Registration.create({
      user: user1._id,
      event: event4._id,
      registrationDate: new Date(Date.now() - 86400000 * 5),
      status: 'CANCELLED'
    });

    console.log('✅ [Seed] Database seeded successfully!');
    console.log('-------------------------------------------------------');
    console.log('Test Accounts:');
    console.log('  1. USER:      john@example.com      | password123');
    console.log('  2. USER:      sarah@example.com     | password123');
    console.log('  3. ORGANIZER: organizer@example.com | password123');
    console.log('  4. ADMIN:     admin@example.com     | password123');
    console.log('-------------------------------------------------------');

    if (disconnectWhenDone) {
      await disconnectDB();
    }
  } catch (error) {
    console.error('❌ [Seed] Error seeding database:', error);
    if (disconnectWhenDone) {
      await disconnectDB();
    }
    throw error;
  }
};

if (require.main === module) {
  seedDatabase(true).then(() => {
    console.log('Seed process finished');
    process.exit(0);
  }).catch((err) => {
    console.error('Seed process failed:', err);
    process.exit(1);
  });
}
