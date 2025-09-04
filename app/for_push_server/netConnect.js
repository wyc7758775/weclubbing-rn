//const WebSocket = require('ws');
import base64 from '../core/base64'
import constant from "../core/constant";
import api from '../core/api';
import DeviceInfo from "react-native-device-info";
var Buffer = require('buffer/').Buffer
var msgListenerList = new Array();
var statusListenerList = new Array();
var msgArray = new Array();
var connectStatus = -100;
var ws = null;

var PING = 1
var MESSAGE = 2
var REGISTER = 3
var save_pkg = null;
var netStatusListoner = null;
var hadSendId = false;
var hadReg = false;
function getObjectSize(obj) {
	let arr = Object.keys(obj)
	return arr.length
}

var heartCheck = {
	TIME_OUT: 1800,//default 2秒
	TOTAL_TRY_TIME:4,
	heartbeat_timer: null,
	hadTryTime:0,
	reset:function(){
		this.hadTryTime = 0;
		//console.warn('reset')
		return this;
	},
	start:function(){
		let self = this;
		if(this.heartbeat_timer != null){
			//console.warn('heartCheck start erro')
			return;
		}
		this.heartbeat_timer = setInterval(function() {
			if(self.TOTAL_TRY_TIME <= self.hadTryTime){
				onNetStatus(-1);
				//console.warn('heartbeat_timer ws.OPEN22222222=='+ws.readyState);
				if(ws){
					ws.close();
				}
				ws = null;
				self.hadTryTime = 0;
				hadReg = false;
				hadSendId = false;
				init();
				// console.warn('timeout init')
				//self.heartbeat_timer && clearInterval(self.heartbeat_timer);
			}else{//try to send ping again
				if(connectStatus >= 0){
					sendPing();
					//console.warn('hadSendId='+hadSendId);
					if(hadSendId == false){
						if (api.d.user && api.d.user.id){
							let messagetxt = {userid:api.d.user.id};
							let jsonStr = JSON.stringify(messagetxt);
							//console.warn('888888888=');
							sendMsg(jsonStr,REGISTER);
							//console.warn('sendMsg REGISTER scuserid:api.d.user.id='+api.d.user.id);
						}
					}
				}
				self.hadTryTime = self.hadTryTime + 1;
				//console.warn('self.hadTryTime='+self.hadTryTime)
			}
		}, this.TIME_OUT)
		return this;
	},//end start:function

	stop:function(){
		this.hadTryTime = 0;
		this.heartbeat_timer && clearInterval(this.heartbeat_timer);
		this.heartbeat_timer == null
		return this;
	},
}

var parseMessage = function (pkg) {
	let cmdType = 0;
	let cmdStr = null;
	let ret = {}
	if (pkg != null) {
		var len = pkg.readUInt16BE(0);
		//console.warn('len==' + len)
		cmdType = pkg.readUInt32BE(2);
		cmdStr = pkg.slice(6, pkg.length).toString();
		//console.warn('cmdType=' + cmdType)
		//console.warn('cmdStr=' + cmdStr) // 內容
		// console.log(last_pkg)
		ret.cmdType = cmdType;
		ret.cmdStr = cmdStr;
	}
	onMessage(ret);
}

var init = function () {
	if(ws !== null){
		//console.warn('erro ws !== null');
		   return;
	}
	heartCheck.reset().start();
	hadSendId = false;
	ws = null;
	if(constant.SERVER_NAME == 'test'){
		ws = new WebSocket('ws://test.vicpalm.com:9091/');
	}else{
		ws = new WebSocket('ws://lpush.vicpalm.com:9091/');
	}
	ws.onopen = () => {
		// connection opened
		//  console.warn('onopen');
		let device = DeviceInfo.getUniqueID();
		if (api.d.user && api.d.user.id){
			let messagetxt = {userid:api.d.user.id,device:device};
			let jsonStr = JSON.stringify(messagetxt);
			sendMsg(jsonStr,REGISTER);
			// console.warn('api.d.user.id='+api.d.user.id);
		}else{
			let messagetxt = {};
			let jsonStr = JSON.stringify(messagetxt);
			sendMsg(jsonStr,REGISTER);
		}
		onNetStatus(0);
		//sendMsg('123456abce我是个大盗贼     范德萨范德萨范德萨发奋斗范德萨范123456abce我是个大盗贼     范德萨范德萨范德萨发奋斗范德萨范123456abce我是个大盗贼     范德萨范德萨范德萨发奋斗范德萨范123456abce我是个大盗贼     范德萨范德萨范德萨发奋斗范德萨范123456abce我是个大盗贼     范德萨范德萨范德萨发奋斗范德萨范德萨范德萨发1111111222222222222222222222222222222789966655555522222222范德萨范德萨发的但是是撒谎高峰过后发广告 范德萨发反倒是的方式广泛的根深蒂固奋斗回公司发给范德萨个规范化赶紧换个环境999短发短发1ss123456abce我是个大盗贼     范德萨范德萨范德萨发奋斗范德萨范德萨范德萨发1111111222222222222222222222222222222789966655555522222222范德萨范德萨发的但是是撒谎高峰过后发广告 范德萨发反倒是的方式广泛的根深蒂固奋斗回公司发给范德萨个规范化赶紧换个环境999短发短发1');
	};

	ws.onmessage = (e) => {

		let data = e.data;
		//console.warn( 'onmessage data=' + data);
		heartCheck.reset();
		//console.warn('e.data=',e.data.length);
		if(e.data === null){
			// console.warn('onmessage e.data === null');
			return;
		}

		if (save_pkg == null) {
			//console.warn('33333');
			let pkg = Buffer.from(data);
			let len = pkg.readUInt16BE(0);
			let cmdType = pkg.readUInt32BE(2);
			if(cmdType && cmdType == PING){//用于保持心跳的命令

			}else{
				//console.warn('onmessage');
				let dataBuf = Buffer.allocUnsafe(pkg.length);
				pkg.copy(dataBuf, 0, 0, pkg.length);
				if(pkg.length == (len + 2)){//一次性接收到完整包
					parseMessage(dataBuf)
				}else if(pkg.length < (len + 2)){//传参数出错了
					// console.warn('包还没有完整');
					save_pkg = dataBuf;
				}else{
					// console.warn('erro','len='+len,'length='+pkg.length);
				}
			}
		}else {
			//console.warn('12111111');
			let saveBuffer = save_pkg.buffer
			let temBuffer = Buffer.from(saveBuffer);
			let len = temBuffer.readUInt16BE(0);
			//console.warn(' lenlen='+len);
			let bufData = Buffer.from(data);
			var buf = Buffer.concat([temBuffer, bufData], save_pkg.length + bufData.length);

			if((save_pkg.length + bufData.length) == len + 2){
				parseMessage(buf)
				save_pkg = null;
			}else if((save_pkg.length + bufData.length) > len + 2){
				// console.warn('err len='+len);
				// console.warn('err save_pkg.length='+save_pkg.length);
				// console.warn('err data.length='+data.length);
			}else{
				save_pkg = buf;
				// console.warn('包还没有完整 len='+len);
				//console.warn('包还没有完整 last_pkg.length='+save_pkg.length);
				//console.warn('包还没有完整 bufData.length='+bufData.length);
			}

		}
	};

	ws.onerror = (e) => {
		// an error occurred
		//console.warn('onerror='+e.message);
		onNetStatus(-2);
		hadReg = false;
		hadSendId = false;
	};

	ws.onclose = (e) => {
		// connection closed
		//console.warn('onclose='+e.code, e.reason);
		onNetStatus(-2);
		hadReg = false;
		hadSendId = false;
	};
}

var handleMsg = function() {
	//console.warn('msgArray.length='+msgArray.length)
	for(var i = 0; i < msgArray.length; i++){
		if(msgArray[i]){
			let data = msgArray[i];
			sendMsg(data,2);
			// console.warn('handleMsg sendmsg i='+i);
			msgArray.splice(i,1);
		}
	}
}

var sendPing = function() {
	if(ws == null){
		//console.warn('ws == null')
		return -1;
	}
	var dataLen = new Buffer(2)
	var cmdType = new Buffer(4)
	//let b = Buffer.from(data)
	dataLen.writeUInt16BE(getObjectSize(cmdType))
	cmdType.writeUInt32BE(PING)
	var last_buffer = Buffer.concat([dataLen, cmdType])
	//console.warn('sendPing ws.readyState=='+ws.readyState);
	if(WebSocket.OPEN == ws.readyState && hadReg){
		ws.send(last_buffer);
		//console.warn('sendPing hadReg1='+hadReg)
	}else{
		//console.warn('sendPing hadReg2='+hadReg)
	}

	return 0;
}

var sendMsg = function(data,msgType) {
	// console.warn('sendMsg data=='+data)
	if(ws == null){
		//console.warn('sendMsg ws == null')
		return -1;
	}
	//console.warn('sendMsg');
	//let id = MESSAGE;
	var hl = new Buffer(2)
	var cid = new Buffer(4)
	let b ;
	var last_buffer;
	if(msgType && msgType == REGISTER){
		cid.writeUInt32BE(REGISTER)
	}else{
		cid.writeUInt32BE(MESSAGE)
	}

	if(data == null){
		hl.writeUInt16BE(getObjectSize(cid));
		last_buffer = Buffer.concat([hl, cid]);
	}else{
		b = Buffer.from(data);
		hl.writeUInt16BE(getObjectSize(b)+getObjectSize(cid))
		last_buffer = Buffer.concat([hl, cid, b])
	}
	//console.warn('sendMsg ws.readyState=='+ws.readyState);
	if(WebSocket.OPEN == ws.readyState){
		if(hadReg){
			ws.send(last_buffer);
		}else{
			if(msgType == REGISTER){
				ws.send(last_buffer);
			}else{
				msgArray.push(data);
			}
		}
		//console.warn('sendMsg msgType='+msgType);
	}
	return 0;
}
exports.sendmsg = sendMsg;

//		obj.cmdType;
// 		obj.cmdStr;
function onMessage(obj) {
	if(obj.cmdType == REGISTER){
		hadReg = true;
		handleMsg();
	}
	if(obj.cmdType == REGISTER){
		if(obj.cmdStr){
			try {
				let params = JSON.parse(obj.cmdStr);
				if(params && params.userid){
					hadSendId = true;
				}else{
					//console.warn('params='+params)
				}
			}catch (e) {

			}
		}
	}
	//console.warn('1111obj.cmdStr='+obj.cmdStr)
	//console.warn('2222obj.cmdType='+obj.cmdType)
	if(obj && obj.cmdType && obj.cmdType !== REGISTER){
		for(var i = 0; i < msgListenerList.length; i++){
			if(msgListenerList[i]){
				msgListenerList[i](obj);
			}
		}
	}
}
//status 0,表示连接上网络了
//status -1,表示消息发送失败或者网络断开
function onNetStatus(status) {
	//console.warn('onNetStatus1 oldStatus='+connectStatus)
	//console.warn('onNetStatus1 status='+status)
	let oldStatus = connectStatus;
	connectStatus = status;
	if(connectStatus != oldStatus){
		for(var i = 0; i < statusListenerList.length; i++){
			if(statusListenerList[i]){
				statusListenerList[i](connectStatus);
			}
		}
	}
}


var reConnect = function (fun) {
	if(connectStatus != 101){
		if(ws){
			ws.close();
		}
		// console.warn('---reConnect')
		ws = null;
		this.hadTryTime = 0;
		connectStatus = -101;
		hadReg = false;
		hadSendId = false;
		init();
	}
}

var destInit = function (fun) {
	if(ws){
		ws.close();
	}
	// console.warn('---reConnect')
	ws = null;
	this.hadTryTime = 0;
	connectStatus = -101;
	hadReg = false;
	hadSendId = false;
}

var getNetStatus = function () {
	return connectStatus;
}

exports.init = init;
exports.reConnect = reConnect;
exports.destInit = destInit;
exports.getNetStatus = getNetStatus;
exports.addMSGListener = function (fun) {
	msgListenerList.push(fun);
}
exports.addNetStatusListener = function (fun) {
	statusListenerList.push(fun);
}
exports.removeNetStatusListener = function (fun) {
	for(var i = 0; i < statusListenerList.length; i++){
		if(statusListenerList[i] === fun){
			statusListenerList.splice(i,1);
		}
	}
}

exports.removeMSGListener = function (fun) {
	for(var i = 0; i < msgListenerList.length; i++){
		if(msgListenerList[i] === fun){
			msgListenerList.splice(i,1);
		}
	}
}
