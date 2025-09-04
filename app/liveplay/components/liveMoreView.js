import {
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import React, {PureComponent} from "react";
import PropTypes from "prop-types";
import press from "../../core/press";
import styles from "../../core/styles";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class liveMoreView extends PureComponent {

    constructor(props) {
        super(props);
        let moreArr = [];
        let pushMoreArr  = [
            {
                image:require('../../img/huanxinIM/anchor_home_footage_audio.png'),
                type:'audio',
                title:'录播管理'
            },
            {
                image:require('../image/anchor_home_beauty.png'),
                type:'skin',
                title:'美颜'
            },
            {
                image:require('../../img/huanxinIM/icon_turn.png'),
                type:'rotating',
                title:'横竖屏'
            },
            {
                image:require('../../img/huanxinIM/icon_client.png'),
                type:'permissions',
                title:'权限管理'
            },
            {
                image:require('../../img/huanxinIM/icon_wallet-32.png'),
                type:'wallet',
                title:'账户'
            },
            {
                image:require('../../img/huanxinIM/icon_HD_32.png'),
                type:'clear',
                title:'清晰度'
            },
            {
                image:require('../image/anchor_home_copy.png'),
                type:'connection',
                title:'推流链接'
            },
            {
                image:require('../../img/huanxinIM/icon_install-32.png'),
                type:'set',
                title:'设置'
            }
        ];
        let playMoreArr  = [
            {
                image:require('../../img/huanxinIM/icon_complain.png'),
                type:'report',
                title:'投诉'
            },
        ];
        if (this.props.typeView == 'push'){
            moreArr = pushMoreArr;
        } else {
            moreArr = playMoreArr;
            if (!this.props.isPointPlay){
                moreArr.unshift(
                    {
                        image:require('../../img/huanxinIM/icon_HD_32.png'),
                        type:'clarity',
                        title:'清晰度'
                    }
                );
            }
        }
        this.state = {
            liveMoreArr:moreArr,
        }
    }

    moreView =()=>{
        const { winWidth, clickOnPress } = this.props;
        let viewArr = [];
        this.state.liveMoreArr.map((item)=>{
            viewArr.push(
                <TouchableOpacity key={'moreKey'+item.type} onPress={press.onPress(clickOnPress,item)}   style={[styles.centerView,{width:winWidth / 5, height:Display.w1(100)}]}>
                    <View style={[styles.centerView]}>
                        <Image source={item.image} style ={{width:Display.w1(31),height:Display.w1(28)}}/>
                    </View>
                    <TextView style={[styles.fontTitle12,{color:'#637481',marginTop:Display.w1(10)}]}>{item.title}</TextView>
                </TouchableOpacity>
            )
        });
        return (
            <View style={[styles.line,styles.middle,{flexWrap:'wrap',width:winWidth,backgroundColor:'#F4F4F4',borderTopRightRadius:12,borderTopLeftRadius:12}]}>
                {viewArr}
            </View>
        );
    }

    render() {
        const { winWidth, winHeight, cancelMore } = this.props;
        return (
            <TouchableOpacity onPress={press.onPress(cancelMore)}  style={[styles.absolute,styles.right,{width:winWidth, height:winHeight,backgroundColor:'rgba(75,75,75,0.44)',borderTopRightRadius:12,borderTopLeftRadius:12,zIndex:2}]}>
                    {this.moreView()}
            </TouchableOpacity>
        );
    }
}
liveMoreView.propTypes = {
    data:PropTypes.object,
    winWidth:PropTypes.number,
    winHeight:PropTypes.number,
    cancelMore:PropTypes.func,
    clickOnPress:PropTypes.func,
    typeView:PropTypes.string,
    isPointPlay:PropTypes.bool,
}
liveMoreView.defaultProps = {
    data:null,
    winWidth: screenW,
    winHeight: screenH,
    cancelMore:null,
    clickOnPress:null,
    typeView:'',
    isPointPlay:false,
}
