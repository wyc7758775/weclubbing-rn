/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {View, Image, Animated, Easing, Modal, AppState, PanResponder, ScrollView} from "react-native";
import ImageRatate from "../card/ImageRatate";
import Display from "../core/Display";
import FrameAnimation from "../component/FrameAnimation";
import styles from "../core/styles";
import TextView from "../component/TextView";
import api from "../core/api";
import util from "../core/util";
import ImageCache from "../component/ImageCache";
import Sound from "react-native-sound";
//红包动画。
class RedPaperReceivedAnimate extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state = {
            orientation:false,
            visible:false,
            bShow:this.props.bShow,
            list:[],
            selected:null,
            price:0,
            headimg:'',
            name:'',
            activeShow:0,
            dataArr:[],
        };
        this.spinValue = new Animated.Value(0);
        this.background = false;

    }

    static defaultProps = {
        merchantUserId:8,
        width:'100%',
        height:'100%',
    };

    props : {
        merchantUserId:PropTypes.number,
        width:PropTypes.number,
        height:PropTypes.number,
    };

    componentDidMount(){

        AppState.addEventListener('change', this._handleAppStateChange);
    }

    _handleAppStateChange=(e)=>{
        if(AppState.currentState == "background"){
            this.background = true;
        }else if(AppState.currentState == "active"){
            //this.videoRef && this.videoRef.resume();
            this.background = false;
            if(this.state.dataArr.length >0 && !this.state.visible && !this.background){
                this.setVisible();
            }
        }
    }

    componentWillUnmount(){
        AppState.removeEventListener('change', this._handleAppStateChange);
        if(this.timer){
            clearTimeout(this.timer)
        }
        if(this.timer1){
            clearTimeout(this.timer1)
        }
    }

    redPaperEmptyArr = () => {
        this.setState({dataArr:[]});
    }

    //缩放
    spin = () => {
        Animated.timing(this.spinValue, {
            toValue: 1,
            duration: 800,
            easing: Easing.linear
        }).start()
    }

    pushRedPaper = (data) =>{
        if(data){
            //大于20才显示特效
            if(data.giftPrice && data.giftPrice >= 2000){
                let d = this.state.dataArr;
                d.push(data);
                this.setState({dataArr:d},()=>{
                    if(this.state.dataArr.length == 1 && !this.state.visible && !this.background){
                        this.setVisible();
                    }
                })
            }
        }
    }

    setVisible =()=>{
        try{
            var play = true;
            if (api.d.LivePushRoomSoundSettingList && api.d.LivePushRoomSoundSettingList.length) {
                for (var i = 0; i < api.d.LivePushRoomSoundSettingList.length; i++) {
                    var item = api.d.LivePushRoomSoundSettingList[i];
                    if ('红包音效' === item.name && item.value == 0) {
                        play = false;
                        break;
                    }
                }
            }

            let arr = this.state.dataArr;
            // console.warn(this.state.dataArr.length)
            if(arr.length>0){
                let price = arr[0].giftPrice != null && arr[0].giftPrice !=undefined ? util.fen2yuan(arr[0].giftPrice,true):0;
                let name = arr[0].fromUserName ? arr[0].fromUserName:'';
                // if(name && name.length >8){
                //     name = name.substring(0, 8) +"..";
                // }
                let headimg = arr[0].fromUserHeadimg ? arr[0].fromUserHeadimg:'';
                //this.spin();
                arr.shift();
                this.setState({dataArr:arr,visible:true,price:price,name:name,headimg:headimg});

                //直播间关闭音效不播放红包声音，暂时屏蔽声音
                if (play) {
                    this.playSound();
                }

            }
        }catch (e) {
        }

    }

    getNumImage = (num)=>{
        if(num == 0){
            return require("../img/huanxinIM/redpaper/0.png");
        }else if(num == 1){
            return require("../img/huanxinIM/redpaper/1.png");
        }else if(num == 2){
            return require("../img/huanxinIM/redpaper/2.png");
        }else if(num == 3){
            return require("../img/huanxinIM/redpaper/3.png");
        }else if(num == 4){
            return require("../img/huanxinIM/redpaper/4.png");
        }else if(num == 5){
            return require("../img/huanxinIM/redpaper/5.png");
        }else if(num == 6){
            return require("../img/huanxinIM/redpaper/6.png");
        }else if(num == 7){
            return require("../img/huanxinIM/redpaper/7.png");
        }else if(num == 8){
            return require("../img/huanxinIM/redpaper/8.png");
        }else if(num == 9){
            return require("../img/huanxinIM/redpaper/9.png");
        }

    }
    //播放声音
    playSound = ()=> {
        var url=require('../img/huanxinIM/moneymusic.mp3');
        if (url) {
            if(this.whoosh) {
                this.whoosh.stop();
                this.whoosh.release();
            }
            this.whoosh = new Sound(url, err => {
                if (err) {
                    return console.log(err)
                }
                    this.whoosh.play(success => {
                        if (success) {
                            console.log('文件播放成功')
                        } else {
                            console.log('文件播放失败')
                        }
                    })
                this.whoosh.setNumberOfLoops(0);
            })

        }
    }
    priceView =(price)=>{

        if(price==null || price ==undefined){
            return <View></View>
        }
        let wan = null;
        let qian = null;
        let bai = null;
        let shi = null;
        let ge = null;
        let dot_1 = null;
        let dot_2 = null;
        if(price >= 10000){
            ge = parseInt(price % 10); // 个位数
            shi = parseInt((price % 100) / 10);  // 十位数
            bai = parseInt((price % 1000) / 100); // 百位数
            qian = parseInt((price % 10000) / 1000); // 千位数
            wan = parseInt(price / 10000); // 千位数
        }else if(price >= 1000){
            ge = parseInt(price % 10); // 个位数
            shi = parseInt((price % 100) / 10);  // 十位数
            bai = parseInt((price % 1000) / 100); // 百位数
            qian = parseInt(price / 1000); // 千位数
        }else if(price >= 100){
            ge = parseInt(price % 10); // 个位数
            shi = parseInt((price % 100) / 10);  // 十位数
            bai = parseInt(price / 100); // 百位数
        }else if(price >= 10){
            ge = parseInt(price % 10); // 个位数
            shi = parseInt(price / 10);  // 十位数
        }else{
            ge = parseInt(price % 10);// 个位数
        }
        //小数点
        let sprice = price + '';
        let arr = sprice.split('.');
        if(arr.length > 1){
            let num = arr[1] + '';
            for(let i = 0;i<num.length;i++){
                if(i == 0){
                    dot_1 = num[i];
                }else if(i == 1){
                    dot_2 = num[i];
                }else{
                    break;
                }
            }
        }

        return(
            <View style={[styles.line,styles.middle]}>
                {
                    wan != null ?
                        <View>
                            <Image style={{resizeMode:"contain",width:Display.w1(18),height:Display.w1(20)}} source={this.getNumImage(wan)}></Image>
                        </View>:null
                }
                {
                    qian != null ?
                        <View style={{marginLeft:Display.w1(2)}}>
                            <Image style={{resizeMode:"contain",width:Display.w1(18),height:Display.w1(20)}} source={this.getNumImage(qian)}></Image>
                        </View>:null
                }
                {
                    bai != null ?
                        <View style={{marginLeft:Display.w1(2)}}>
                            <Image style={{resizeMode:"contain",width:Display.w1(18),height:Display.w1(20)}} source={this.getNumImage(bai)}></Image>
                        </View>:null
                }
                {
                    shi != null ?
                        <View style={{marginLeft:Display.w1(2)}}>
                            <Image style={{resizeMode:"contain",width:Display.w1(18),height:Display.w1(20)}} source={this.getNumImage(shi)}></Image>
                        </View>:null
                }
                {
                    ge != null ?
                        <View style={{marginLeft:Display.w1(2)}}>
                            <Image style={{resizeMode:"contain",width:Display.w1(18),height:Display.w1(20)}} source={this.getNumImage(ge)}></Image>
                        </View>:null
                }
                {
                    dot_1 != null ?
                        <View style={[styles.line,{width:Display.w1(6),height:Display.w1(20),marginLeft:Display.w1(2)}]}>
                            <Image style={[styles.absolute,{resizeMode:"contain",bottom:0,width:Display.w1(6),height:Display.w1(6)}]} source={require('../img/huanxinIM/redpaper/poit.png')}></Image>
                        </View>:null
                }
                {
                    dot_1 != null ?
                        <View style={[styles.line,{marginLeft:Display.w1(2)}]}>
                            <Image style={{resizeMode:"contain",width:Display.w1(18),height:Display.w1(20)}} source={this.getNumImage(dot_1)}></Image>
                        </View>:null
                }
                {
                    dot_2 != null ?
                        <View style={{marginLeft:Display.w1(2)}}>
                            <Image style={{resizeMode:"contain",width:Display.w1(18),height:Display.w1(20)}} source={this.getNumImage(dot_2)}></Image>
                        </View>:null
                }
                <View style={{marginLeft:Display.w1(6)}}>
                    <Image style={{resizeMode:"contain",width:Display.w1(22),height:Display.w1(22)}} source={require('../img/huanxinIM/redpaper/yuan.png')}></Image>
                </View>
            </View>
        )

    }


    render() {
        let imageLIst = [];
        let priceView = null;
        //从9到14重复播放3次
        if(this.state.price == 1){
            imageLIst = [
                require('../img/huanxinIM/redpaper/red_paper1-5.png'),
                require('../img/huanxinIM/redpaper/red_paper1-6.png'),
                require('../img/huanxinIM/redpaper/red_paper1-7.png'),
                require('../img/huanxinIM/redpaper/red_paper1-8.png'),
                require('../img/huanxinIM/redpaper/red_paper1-9.png'),
                require('../img/huanxinIM/redpaper/red_paper1-10.png'),
                require('../img/huanxinIM/redpaper/red_paper1-11.png'),
                require('../img/huanxinIM/redpaper/red_paper1-12.png'),
                require('../img/huanxinIM/redpaper/red_paper1-13.png'),
                require('../img/huanxinIM/redpaper/red_paper1-14.png'),
                require('../img/huanxinIM/redpaper/red_paper1-9.png'),
                require('../img/huanxinIM/redpaper/red_paper1-10.png'),
                require('../img/huanxinIM/redpaper/red_paper1-11.png'),
                require('../img/huanxinIM/redpaper/red_paper1-12.png'),
                require('../img/huanxinIM/redpaper/red_paper1-13.png'),
                require('../img/huanxinIM/redpaper/red_paper1-14.png'),
            ];
        }else if(this.state.price == 5){
            imageLIst = [
                require('../img/huanxinIM/redpaper/red_paper5-5.png'),
                require('../img/huanxinIM/redpaper/red_paper5-6.png'),
                require('../img/huanxinIM/redpaper/red_paper5-7.png'),
                require('../img/huanxinIM/redpaper/red_paper5-8.png'),
                require('../img/huanxinIM/redpaper/red_paper5-9.png'),
                require('../img/huanxinIM/redpaper/red_paper5-10.png'),
                require('../img/huanxinIM/redpaper/red_paper5-11.png'),
                require('../img/huanxinIM/redpaper/red_paper5-12.png'),
                require('../img/huanxinIM/redpaper/red_paper5-13.png'),
                require('../img/huanxinIM/redpaper/red_paper5-14.png'),
                require('../img/huanxinIM/redpaper/red_paper5-9.png'),
                require('../img/huanxinIM/redpaper/red_paper5-10.png'),
                require('../img/huanxinIM/redpaper/red_paper5-11.png'),
                require('../img/huanxinIM/redpaper/red_paper5-12.png'),
                require('../img/huanxinIM/redpaper/red_paper5-13.png'),
                require('../img/huanxinIM/redpaper/red_paper5-14.png'),
            ];
        }else if(this.state.price == 10){
            imageLIst = [
                require('../img/huanxinIM/redpaper/red_paper10-5.png'),
                require('../img/huanxinIM/redpaper/red_paper10-6.png'),
                require('../img/huanxinIM/redpaper/red_paper10-7.png'),
                require('../img/huanxinIM/redpaper/red_paper10-8.png'),
                require('../img/huanxinIM/redpaper/red_paper10-9.png'),
                require('../img/huanxinIM/redpaper/red_paper10-10.png'),
                require('../img/huanxinIM/redpaper/red_paper10-11.png'),
                require('../img/huanxinIM/redpaper/red_paper10-12.png'),
                require('../img/huanxinIM/redpaper/red_paper10-13.png'),
                require('../img/huanxinIM/redpaper/red_paper10-14.png'),
                require('../img/huanxinIM/redpaper/red_paper10-9.png'),
                require('../img/huanxinIM/redpaper/red_paper10-10.png'),
                require('../img/huanxinIM/redpaper/red_paper10-11.png'),
                require('../img/huanxinIM/redpaper/red_paper10-12.png'),
                require('../img/huanxinIM/redpaper/red_paper10-13.png'),
                require('../img/huanxinIM/redpaper/red_paper10-14.png'),
            ];
        }else if(this.state.price == 20){
            imageLIst = [
                require('../img/huanxinIM/redpaper/red_paper20-5.png'),
                require('../img/huanxinIM/redpaper/red_paper20-6.png'),
                require('../img/huanxinIM/redpaper/red_paper20-7.png'),
                require('../img/huanxinIM/redpaper/red_paper20-8.png'),
                require('../img/huanxinIM/redpaper/red_paper20-9.png'),
                require('../img/huanxinIM/redpaper/red_paper20-10.png'),
                require('../img/huanxinIM/redpaper/red_paper20-11.png'),
                require('../img/huanxinIM/redpaper/red_paper20-12.png'),
                require('../img/huanxinIM/redpaper/red_paper20-13.png'),
                require('../img/huanxinIM/redpaper/red_paper20-14.png'),
                require('../img/huanxinIM/redpaper/red_paper20-9.png'),
                require('../img/huanxinIM/redpaper/red_paper20-10.png'),
                require('../img/huanxinIM/redpaper/red_paper20-11.png'),
                require('../img/huanxinIM/redpaper/red_paper20-12.png'),
                require('../img/huanxinIM/redpaper/red_paper20-13.png'),
                require('../img/huanxinIM/redpaper/red_paper20-14.png'),
            ];
        }else if(this.state.price == 50){
            imageLIst = [
                require('../img/huanxinIM/redpaper/red_paper50-5.png'),
                require('../img/huanxinIM/redpaper/red_paper50-6.png'),
                require('../img/huanxinIM/redpaper/red_paper50-7.png'),
                require('../img/huanxinIM/redpaper/red_paper50-8.png'),
                require('../img/huanxinIM/redpaper/red_paper50-9.png'),
                require('../img/huanxinIM/redpaper/red_paper50-10.png'),
                require('../img/huanxinIM/redpaper/red_paper50-11.png'),
                require('../img/huanxinIM/redpaper/red_paper50-12.png'),
                require('../img/huanxinIM/redpaper/red_paper50-13.png'),
                require('../img/huanxinIM/redpaper/red_paper50-14.png'),
                require('../img/huanxinIM/redpaper/red_paper50-9.png'),
                require('../img/huanxinIM/redpaper/red_paper50-10.png'),
                require('../img/huanxinIM/redpaper/red_paper50-11.png'),
                require('../img/huanxinIM/redpaper/red_paper50-12.png'),
                require('../img/huanxinIM/redpaper/red_paper50-13.png'),
                require('../img/huanxinIM/redpaper/red_paper50-14.png'),
            ];
        }else if(this.state.price == 100){
            imageLIst = [
                require('../img/huanxinIM/redpaper/red_paper100-5.png'),
                require('../img/huanxinIM/redpaper/red_paper100-6.png'),
                require('../img/huanxinIM/redpaper/red_paper100-7.png'),
                require('../img/huanxinIM/redpaper/red_paper100-8.png'),
                require('../img/huanxinIM/redpaper/red_paper100-9.png'),
                require('../img/huanxinIM/redpaper/red_paper100-10.png'),
                require('../img/huanxinIM/redpaper/red_paper100-11.png'),
                require('../img/huanxinIM/redpaper/red_paper100-12.png'),
                require('../img/huanxinIM/redpaper/red_paper100-13.png'),
                require('../img/huanxinIM/redpaper/red_paper100-14.png'),
                require('../img/huanxinIM/redpaper/red_paper100-9.png'),
                require('../img/huanxinIM/redpaper/red_paper100-10.png'),
                require('../img/huanxinIM/redpaper/red_paper100-11.png'),
                require('../img/huanxinIM/redpaper/red_paper100-12.png'),
                require('../img/huanxinIM/redpaper/red_paper100-13.png'),
                require('../img/huanxinIM/redpaper/red_paper100-14.png'),
            ];
        }else{
            imageLIst = [
                require('../img/huanxinIM/redpaper/red_paper_a5.png'),
                require('../img/huanxinIM/redpaper/red_paper_a6.png'),
                require('../img/huanxinIM/redpaper/red_paper_a7.png'),
                require('../img/huanxinIM/redpaper/red_paper_a8.png'),
                require('../img/huanxinIM/redpaper/red_paper_a9.png'),
                require('../img/huanxinIM/redpaper/red_paper_a10.png'),
                require('../img/huanxinIM/redpaper/red_paper_a11.png'),
                require('../img/huanxinIM/redpaper/red_paper_a12.png'),
                require('../img/huanxinIM/redpaper/red_paper_a13.png'),
                require('../img/huanxinIM/redpaper/red_paper_a14.png'),
                require('../img/huanxinIM/redpaper/red_paper_a9.png'),
                require('../img/huanxinIM/redpaper/red_paper_a10.png'),
                require('../img/huanxinIM/redpaper/red_paper_a11.png'),
                require('../img/huanxinIM/redpaper/red_paper_a12.png'),
                require('../img/huanxinIM/redpaper/red_paper_a13.png'),
                require('../img/huanxinIM/redpaper/red_paper_a14.png'),

            ];
            priceView = this.priceView(this.state.price);
        }
        return (
            <View>
                {
                    this.state.visible ?
                        <View style={[styles.centerView,{marginTop:(this.props.height-Display.w1(366))/2,marginLeft:(this.props.width -Display.w1(346))/2, width:Display.w1(346),height:Display.w1(366)}]}>
                            <ImageRatate width={Display.w1(300)} height={Display.w1(300)} source={require('../img/huanxinIM/redpaper/blight.png')}></ImageRatate>
                            <View style={[styles.absolute,{left:Display.w1(17),width:Display.w1(312),height:Display.w1(325)}]}>
                                <View style={[styles.line,styles.middle,{marginLeft:Display.w1(60),marginBottom:Display.w1(10),backgroundColor: "#403f3b70",borderRadius:Display.w1(16),width:Display.w1(200),height:Display.w1(28)}]}>
                                    <ImageCache thumbnailRatio={0.4} width={Display.w1(26)} height={Display.w1(26)} borderRadius={Display.w1(14)} source={api.toSource(this.state.headimg)}></ImageCache>
                                    <TextView numberOfLines={1} style={{width:Display.w1(80),marginLeft:Display.w1(6),fontSize:10,color:"#ffc653"}}>{this.state.name}</TextView>
                                    <TextView style={{marginLeft:Display.w1(6),fontSize:10,color:"#ffc653"}}>送了{this.state.price}元红包</TextView>
                                </View>
                                <FrameAnimation endCallBack={()=>{
                                    this.spinValue.setValue(0);
                                    this.setState({visible:false});
                                    ///间隔一秒播放下一个
                                    if(this.state.dataArr.length>0){
                                        if(this.timer){
                                            clearTimeout(this.timer);
                                        }
                                        this.timer = setTimeout(()=>{
                                            this.setVisible();
                                        },800);
                                    }

                                }} delay={200} loop={false} imageSources={imageLIst} width={Display.w1(312)} height={Display.w1(325)}></FrameAnimation>
                                {
                                    priceView ?
                                        <View style={[styles.absolute,{bottom:Display.w1(84),left:Display.w1(93)}]}>
                                            <View style={[styles.centerView,{width:Display.w1(132),height:Display.w1(55)}]}>
                                                {priceView}
                                            </View>
                                        </View>:null
                                }

                            </View>
                        </View>
                         :null
                }

             </View>
        );
    }
}
export default RedPaperReceivedAnimate;
