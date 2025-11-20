import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const TEST_TITLE = 'Test Job Title'
const LOREM_IPSUM = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis commodo, nunc at varius ultricies, urna ligula sollicitudin leo, sed tincidunt justo orci eget neque. Donec laoreet enim sit amet augue egestas, ut aliquam metus bibendum.`
const LOREM_PARAGRAPH = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed id eros a mauris dictum fermentum. Integer eu porta eros. Suspendisse potenti. Sed convallis lacus vel velit pulvinar convallis.`

async function run() {
  try {
    const result = await prisma.job.updateMany({
      data: {
        title: TEST_TITLE,
        jobIntro: LOREM_PARAGRAPH,
        description: `${LOREM_IPSUM}\n\n${LOREM_PARAGRAPH}`,
        keyResponsibilities: `${LOREM_PARAGRAPH}\n\n${LOREM_IPSUM}`,
        requirements: `${LOREM_IPSUM}\n\n${LOREM_PARAGRAPH}`,
      },
    })

    console.log(`Updated ${result.count} job${result.count === 1 ? '' : 's'} with test data.`)
  } catch (error) {
    console.error('Failed to update jobs:', error)
    process.exitCode = 1
  } finally {
    await prisma.$disconnect()
  }
}

run()
