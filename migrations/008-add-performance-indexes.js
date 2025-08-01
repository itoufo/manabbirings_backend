'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Workshop テーブルのインデックス
    await queryInterface.addIndex('workshops', ['status'], {
      name: 'workshops_status_idx'
    });
    
    await queryInterface.addIndex('workshops', ['start_datetime'], {
      name: 'workshops_start_datetime_idx'
    });
    
    await queryInterface.addIndex('workshops', ['price'], {
      name: 'workshops_price_idx'
    });
    
    await queryInterface.addIndex('workshops', ['status', 'start_datetime'], {
      name: 'workshops_status_start_datetime_idx'
    });
    
    // 既存のorganization_idインデックスがない場合のみ作成
    const workshopIndexes = await queryInterface.showIndex('workshops');
    const hasOrgIdIndex = workshopIndexes.some(idx => idx.name === 'workshops_organization_id');
    
    if (!hasOrgIdIndex) {
      await queryInterface.addIndex('workshops', ['organization_id'], {
        name: 'workshops_organization_id_idx'
      });
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('workshops', 'workshops_status_idx');
    await queryInterface.removeIndex('workshops', 'workshops_start_datetime_idx');
    await queryInterface.removeIndex('workshops', 'workshops_price_idx');
    await queryInterface.removeIndex('workshops', 'workshops_status_start_datetime_idx');
    
    // organization_idインデックスは既存の可能性があるため削除しない
  }
};