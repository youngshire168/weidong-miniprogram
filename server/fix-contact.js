
const mongoose = require('mongoose');
const Contact = require('./src/models/Contact');

const MONGO_URI = 'mongodb://localhost:27017/weidong';

async function fixContact() {
  console.log('正在连接数据库...');
  await mongoose.connect(MONGO_URI);
  console.log('数据库连接成功！\n');
  
  let contact = await Contact.findOne();
  
  if (contact) {
    console.log('找到现有记录，正在检查字段...');
    const contactObj = contact.toObject();
    console.log('当前字段:', Object.keys(contactObj));
    
    // 如果没有logo字段，就添加
    if (!contactObj.hasOwnProperty('logo')) {
      console.log('✗ 缺少logo字段，正在更新...');
      contact = await Contact.findByIdAndUpdate(
        contact._id, 
        { 
          $set: { 
            logo: '', 
            qrCode: '',
            phone: contact.phone || '400-666-8888',
            wechat: contact.wechat || 'weidong888',
            email: contact.email || 'info@weidong.com',
            address: contact.address || '云南省昆明市五华区',
            businessHours: contact.businessHours || '周一至周日 9:00-18:00'
          } 
        }, 
        { new: true }
      );
      console.log('✓ 记录已更新！');
    } else {
      console.log('✓ logo字段已存在');
    }
    
    console.log('\n最终记录:', JSON.stringify(contact.toObject(), null, 2));
  } else {
    console.log('没有找到记录，创建新记录...');
    contact = await Contact.create({
      phone: '400-666-8888',
      wechat: 'weidong888',
      email: 'info@weidong.com',
      address: '云南省昆明市五华区',
      businessHours: '周一至周日 9:00-18:00',
      logo: '',
      qrCode: ''
    });
    console.log('✓ 新记录已创建！');
  }
  
  await mongoose.disconnect();
  console.log('\n完成！现在可以去管理后台上传logo了');
}

fixContact().catch(console.error);
