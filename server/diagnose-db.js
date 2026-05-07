
const mongoose = require('mongoose');
const Category = require('./src/models/Category');
const Service = require('./src/models/Service');
const Contact = require('./src/models/Contact');

const MONGO_URI = 'mongodb://localhost:27017/weidong';

async function diagnoseDB() {
  console.log('====================================');
  console.log('  数据库诊断工具');
  console.log('====================================\n');
  
  try {
    console.log('正在连接数据库...');
    await mongoose.connect(MONGO_URI);
    console.log('✓ 数据库连接成功！\n');
    
    // 检查分类
    const categoryCount = await Category.countDocuments();
    console.log(`📁 分类数量: ${categoryCount}`);
    if (categoryCount > 0) {
      const categories = await Category.find().select('name icon sort');
      console.log('  分类列表:');
      categories.forEach((cat, i) => {
        console.log(`    ${i+1}. ${cat.name} (icon: ${cat.icon ? '有' : '无'}, sort: ${cat.sort})`);
      });
    }
    console.log('');
    
    // 检查服务
    const serviceCount = await Service.countDocuments();
    console.log(`🛠️  服务数量: ${serviceCount}`);
    if (serviceCount > 0) {
      const services = await Service.find().select('name category sort');
      console.log('  服务列表:');
      services.forEach((srv, i) => {
        console.log(`    ${i+1}. ${srv.name} (分类: ${srv.category}, sort: ${srv.sort})`);
      });
    }
    console.log('');
    
    // 检查联系方式
    const contactCount = await Contact.countDocuments();
    console.log(`📞 联系方式记录数: ${contactCount}`);
    if (contactCount > 0) {
      const contact = await Contact.findOne();
      console.log('  联系方式数据:');
      console.log('    phone:', contact.phone);
      console.log('    wechat:', contact.wechat);
      console.log('    email:', contact.email);
      console.log('    logo:', contact.logo ? contact.logo : '(空)');
      console.log('    所有字段:', Object.keys(contact.toObject()));
    }
    console.log('');
    
    console.log('====================================');
    console.log('  诊断完成！');
    console.log('====================================');
    
  } catch (error) {
    console.error('✗ 错误:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n数据库已断开连接');
  }
}

diagnoseDB();
