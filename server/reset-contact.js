
const mongoose = require('mongoose');
const Contact = require('./src/models/Contact');

const MONGO_URI = 'mongodb://localhost:27017/weidong';

async function resetContact() {
  console.log('正在连接数据库...');
  await mongoose.connect(MONGO_URI);
  console.log('数据库连接成功！\n');
  
  // 删除所有现有记录
  const deleteResult = await Contact.deleteMany({});
  console.log(`已删除 ${deleteResult.deletedCount} 条旧记录\n`);
  
  // 创建新记录
  const newContact = await Contact.create({
    phone: '400-666-8888',
    wechat: 'weidong888',
    email: 'info@weidong.com',
    address: '云南省昆明市五华区',
    businessHours: '周一至周日 9:00-18:00',
    logo: '',
    qrCode: ''
  });
  
  console.log('已创建新记录:', JSON.stringify(newContact.toObject(), null, 2));
  
  await mongoose.disconnect();
  console.log('\n数据库已重置完成！现在可以去管理后台上传logo了');
}

resetContact().catch(console.error);
