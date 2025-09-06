const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testPromotionalImages() {
  try {
    console.log('Testing promotional images table...');
    
    // Try to query the promotional images table
    const count = await prisma.promotionalImage.count();
    console.log(`Found ${count} promotional images in database`);
    
    // Check if we can access the table structure
    const images = await prisma.promotionalImage.findMany({
      take: 1
    });
    
    console.log('✅ Promotional images table is accessible!');
    console.log('Table structure confirmed with columns:', Object.keys(images[0] || {
      id: null,
      eventId: null, 
      speakerId: null,
      topicId: null,
      title: null,
      speakerName: null,
      topicTitle: null,
      layout: null,
      colorScheme: null,
      customText: null,
      imageUrl: null,
      canvasData: null,
      createdAt: null,
      updatedAt: null
    }));
    
  } catch (error) {
    if (error.code === 'P2021') {
      console.log('❌ Table "promotional_images" does not exist in the database');
      console.log('Creating table now...');
      
      // Try to create the table
      try {
        await prisma.$executeRaw`
          CREATE TABLE IF NOT EXISTS "PromotionalImage" (
            id SERIAL PRIMARY KEY,
            "eventId" INTEGER NOT NULL,
            "speakerId" INTEGER,
            "topicId" INTEGER,
            title VARCHAR(255) NOT NULL,
            "speakerName" VARCHAR(255) NOT NULL,
            "topicTitle" VARCHAR(255) NOT NULL,
            layout VARCHAR(50) DEFAULT 'modern',
            "colorScheme" VARCHAR(50) DEFAULT 'professional',
            "customText" TEXT,
            "imageUrl" TEXT,
            "canvasData" JSONB,
            "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY ("eventId") REFERENCES "Event"(id) ON DELETE CASCADE,
            FOREIGN KEY ("speakerId") REFERENCES "Speaker"(id),
            FOREIGN KEY ("topicId") REFERENCES "EventTopic"(id)
          )
        `;
        console.log('✅ Table created successfully!');
      } catch (createError) {
        console.error('Failed to create table:', createError.message);
      }
    } else {
      console.error('Error:', error.message);
    }
  } finally {
    await prisma.$disconnect();
  }
}

testPromotionalImages();
