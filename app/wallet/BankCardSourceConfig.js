'use strict';

import Pinyin from "../component/Pinyin";

const bankMap = {
    'HXYH' : require('../img/mine/wallet/bankCard/HXYH.png'),
    'JTYH' : require('../img/mine/wallet/bankCard/JTYH.png'),
    'SHPDFZYH' : require('../img/mine/wallet/bankCard/SHPDFZYH.png'),
    'XYYH' : require('../img/mine/wallet/bankCard/XYYH.png'),
    'ZGGSYH' : require('../img/mine/wallet/bankCard/ZGGSYH.png'),
    'ZGJSYH' : require('../img/mine/wallet/bankCard/ZGJSYH.png'),
    'ZGMSYH' : require('../img/mine/wallet/bankCard/ZGMSYH.png'),
    'ZGNYYH' : require('../img/mine/wallet/bankCard/ZGNYYH.png'),
    'ZGYH' : require('../img/mine/wallet/bankCard/ZGYH.png'),
    'ZSYH' : require('../img/mine/wallet/bankCard/ZSYH.png'),
    'ZXYH' : require('../img/mine/wallet/bankCard/ZXYH.png'),
}

const bankIconMap = {
    'HXYH' : require('../img/mine/wallet/bankCard/icon/HXYH.png'),
    'JTYH' : require('../img/mine/wallet/bankCard/icon/JTYH.png'),
    'SHPDFZYH' : require('../img/mine/wallet/bankCard/icon/SHPDFZYH.png'),
    'XYYH' : require('../img/mine/wallet/bankCard/icon/XYYH.png'),
    'ZGGSYH' : require('../img/mine/wallet/bankCard/icon/ZGGSYH.png'),
    'ZGJSYH' : require('../img/mine/wallet/bankCard/icon/ZGJSYH.png'),
    'ZGMSYH' : require('../img/mine/wallet/bankCard/icon/ZGMSYH.png'),
    'ZGNYYH' : require('../img/mine/wallet/bankCard/icon/ZGNYYH.png'),
    'ZGYH' : require('../img/mine/wallet/bankCard/icon/ZGYH.png'),
    'ZSYH' : require('../img/mine/wallet/bankCard/icon/ZSYH.png'),
    'ZXYH' : require('../img/mine/wallet/bankCard/icon/ZXYH.png'),
}

exports.getBankBgImg = function(bank) {
    var name = Pinyin.getCamelChars(bank);
    if (bankMap[name]) {
        return bankMap[name];
    }else {
        return require('../img/mine/wallet/bankCard/default.png');
    }
}

exports.getBankIcon = function(bank) {
    var name = Pinyin.getCamelChars(bank);
    if (bankIconMap[name]) {
        return bankIconMap[name];
    }else {
        return require('../img/mine/wallet/bankCard/icon/default.png');
    }
}