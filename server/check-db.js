
const mongoose = require('mongoose');
const Contact = require('./src/models/Contact');

const MONGO_URI = 'mongodb://localhost:27017/weidong';

async function checkDB() {
  console.log('正在连接数据库...');
  await mongoose.connect(MONGO_URI);
  console.log('数据库连接成功！\n');
  
  const contacts = await Contact.find();
  console.log(`找到 ${contacts.length} 条联系方式记录:\n`);
  
  if (contacts.length > 0) {
    const contact = contacts[0];
    console.log('当前记录内容:', JSON.stringify(contact.toObject(), null, 2));
    console.log('\n包含字段:', Object.keys(contact.toObject()));
  }
  
  await mongoose.disconnect();
  console.log('\n数据库已断开连接');
}

checkDB().catch(console.error);
