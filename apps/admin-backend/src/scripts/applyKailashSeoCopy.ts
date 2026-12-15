import 'dotenv/config';
import mongoose from 'mongoose';
import { SiteContent } from '../models/SiteContent';
import { Package } from '../models/Package';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tours-travels';

// One-off: applies the Kailash SEO copy drafted for the on-page SEO pass (see the
// "Add per-package/category SEO fields" work) directly to the live documents, since
// writing it through the admin UI wasn't available in that session.
const CATEGORY_SEO = {
  metaTitle: 'Mount Kailash & Mansarovar Yatra Packages | Nepal',
  metaDescription:
    "Explore Mount Kailash and Lake Mansarovar on overland, fly-in or helicopter Yatra packages from Nepal — expert-led pilgrimage tours into Tibet's sacred sites.",
};

const PACKAGE_SEO: Record<string, { metaTitle: string; metaDescription: string }> = {
  'Kailash Tour 2027 | Fly in Drive Out': {
    metaTitle: 'Kailash Fly-In Drive-Out Tour 2027 | Mansarovar Yatra',
    metaDescription:
      'Fly to Lhasa, drive to Mount Kailash and Lake Mansarovar on this 2027 fly-in, drive-out Kailash Yatra package from Nepal — sacred rituals, Tibetan culture.',
  },
  'Kailash Mansarovar Yatra 2027 Via Helicopter': {
    metaTitle: 'Kailash Mansarovar Helicopter Yatra 2027 | Nepal',
    metaDescription:
      'Join the 2027 Kailash Mansarovar Yatra via helicopter from Nepalgunj — a comfortable pilgrimage to Mount Kailash and Lake Mansarovar through the Himalayas.',
  },
  'Mount Kailash Overland Yatra 2027': {
    metaTitle: 'Mount Kailash Overland Yatra 2027 | Nepal Tour',
    metaDescription:
      'Travel overland through Tibet to Mount Kailash and Lake Mansarovar on the 2027 Overland Yatra — high passes, remote villages and a sacred pilgrimage route.',
  },
};

async function applyKailashSeoCopy(): Promise<void> {
  await mongoose.connect(MONGODB_URI);

  const siteContent = await SiteContent.findOne();
  if (!siteContent) {
    console.log('No site content document found.');
  } else {
    const category = siteContent.tripsMenu.find((c) => c.key === 'kailash');
    if (!category) {
      console.log('No "kailash" category found in tripsMenu.');
    } else {
      category.metaTitle = CATEGORY_SEO.metaTitle;
      category.metaDescription = CATEGORY_SEO.metaDescription;
      await siteContent.save();
      console.log('Updated Kailash category SEO fields.');
    }
  }

  for (const [title, seo] of Object.entries(PACKAGE_SEO)) {
    const pkg = await Package.findOne({ title });
    if (!pkg) {
      console.log(`No package found with title "${title}" — skipping.`);
      continue;
    }
    pkg.metaTitle = seo.metaTitle;
    pkg.metaDescription = seo.metaDescription;
    await pkg.save();
    console.log(`Updated SEO fields for "${title}".`);
  }

  await mongoose.disconnect();
}

applyKailashSeoCopy().catch((err) => {
  console.error(err);
  process.exit(1);
});
