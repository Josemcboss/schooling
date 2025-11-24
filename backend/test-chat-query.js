const { Conversation, Message, User, Session } = require('./src/models');

async function testQuery() {
  try {
    console.log('Connecting...');
    // Mock request parameters
    const sessionId = 'b2ed82d6-fcb6-4027-af67-e30ec81b5efb'; // From user report

    // 1. Find Conversation
    console.log('Finding conversation...');
    let conversation = await Conversation.findOne({
      where: { sessionId: sessionId }
    });

    if (!conversation) {
      console.log('Conversation not found, creating mock...');
      // Create a mock conversation if needed
      console.log('Creating mock conversation...');
      // Need valid user IDs. Let's try to find some users.
      const user = await User.findOne();
      if (!user) {
          console.log('No users found.');
          return;
      }
      
      conversation = await Conversation.create({
        userId1: user.id, // Legacy field, but might be required by DB constraint if not nullable yet? I made it nullable.
        studentUserId: user.id,
        tutorUserId: user.id,
        subject: 'Test Chat',
        status: 'active'
      });
    }
    console.log('Conversation ID:', conversation.id);

    // 2. Find Messages
    console.log('Finding messages...');
    const messages = await Message.findAll({
      where: { conversationId: conversation.id },
      order: [['createdAt', 'ASC']],
      limit: 50,
      include: [
        {
          model: User,
          as: 'sender',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      logging: console.log
    });

    console.log('Messages found:', messages.length);
    process.exit(0);
  } catch (error) {
    console.error('Error executing query:', error);
    process.exit(1);
  }
}

testQuery();
