/**
    @activeName: fix
    @description: fix 获取封面图的逻辑
    @author: 吴雨村
    @time: 2020-09-23 16:45:14
**/
import React, {Component} from "react";
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image} from "react-native";

import api from "../../../../core/api";
import Display from "../../../../core/Display";
import press from "../../../../core/press";
import styles from "../../../../core/styles";
import util from "../../../../core/util";
import TextView from "../../../../component/TextView";
import PopupWindow from "../../../../component/PopupWindow";

import ShareModule from "../../../../component/shareModule";

import Toast from "react-native-root-toast";

class ShareBtnView extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            bShowPop: false,
            sharesCount: this.props.data && this.props.data.shares ? this.props.data.shares : 0,
        }
    }

    static defaultProps = {
        data: null,
    };
    props: {
        data: any,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    // shouldComponentUpdate(nextProps, nextState) {
    //     if (nextProps.data && this.props.data) {
    //         if (nextProps.data.id !== this.props.data.id) {
    //             this.setState({sharesCount:nextProps.data.shares ? nextProps.data.shares : 0});
    //         }
    //         else if (nextProps.data.id == this.props.data.id) {
    //             if (this.props.data.shares && this.props.data.shares > this.state.sharesCount) {
    //                 this.state.sharesCount = this.props.data.shares;
    //                 this.setState({sharesCount:this.props.data.shares});
    //             }
    //         }
    //     }
    //     return true;
    // }

    shareCollect = () => {
        this.setState({sharesCount: this.state.sharesCount + 1});
    }

    btnShare = () => {
        if (this.props.data) {
            if (this.props.data.status == -1) {
                Toast.show('此条动态审核不通过，无法分享', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            this.setState({bShowPop: true});
        }
    }

    showShare = () => {
        this.setState({bShowPop: !this.state.bShowPop});
    }

    getDescription = () => {
        let description = "";
        if (this.props.data && this.props.data.description) {
            description = this.props.data.description;
        } else if (this.props.data && this.props.data.json && this.props.data.json.length > 0) {
            var jsonArr = util.jsonParse(this.props.data.json);
            for (var i = 0; i < jsonArr.length; i++) {
                var item = jsonArr[i];
                if (item.type == 'text') {
                    description = item.value;
                    break;
                }
            }
        }
        return description;
    }

    getFileUrls = () => {
        let fileUrls = [];
        if (this.props.data && this.props.data.json) {
            var jsonDataArr = util.jsonParse(this.props.data.json);

            if (jsonDataArr && jsonDataArr.length > 0) {
                for (var i = 0; i < jsonDataArr.length; i++) {
                    if (jsonDataArr[i].type == 'image' && util.isImage(jsonDataArr[i].value)) {
                        fileUrls.push(jsonDataArr[i].value)
                    } else if (jsonDataArr[i].type == 'video' || (jsonDataArr[i].type == 'image' && util.isVideo(jsonDataArr[i].value))) {
                        fileUrls.push(jsonDataArr[i].image)
                    } else if (jsonDataArr[i].type == 'link') {
                        fileUrls.push(jsonDataArr[i].image)
                    } else if (jsonDataArr[i].type == 'web' && jsonDataArr[i].value && jsonDataArr[i].value.value && jsonDataArr[i].value.image) {
                        //web类型是旧数据,3d全景图地址
                        fileUrls.push(jsonDataArr[i].value.image)
                    }
                }
            }
        } else if (this.props.data && this.props.data.fileUrls && this.props.data.fileUrls.length) {
            fileUrls = this.props.data.fileUrls;
        }
        return fileUrls
    }

    render() {
        if (!this.props.data) {
            return null;
        }

        let shareDescription = this.getDescription();
        let shareFileUrls = this.getFileUrls();
        let imgUrl = ''
        if (shareFileUrls[0]) {
            imgUrl = shareFileUrls[0];
        }else {
            imgUrl = util.getMerchantInfoHeadimg(this.props.data.merchant);
        }
        let shareTitle = this.props.data && this.props.data.merchant && this.props.data.merchant.name ? this.props.data.merchant.name : '';

        // let sharesCountStr = '' + this.state.sharesCount;
        // if (this.state.sharesCount >= 10000) {
        //     sharesCountStr = (this.state.sharesCount / 10000).toFixed(1);
        //     if (sharesCountStr.endsWith(".0")) {
        //         sharesCountStr = sharesCountStr.replace(".0", "");
        //     }
        //     sharesCountStr += '万'
        // }
        return (
            <View>
                <TouchableOpacity style={[styles.middle, styles.line, {
                    width: Display.w1(80),
                    height: '100%',
                    paddingLeft: Display.w1(16)
                }]} onPress={press.onLogin(this.btnShare)}>
                    <Image style={{width: Display.w1(16), height: Display.w1(16), tintColor: '#a0a0a0'}}
                           source={require('../../../../img/merchant/news/icon_share_feeds.png')}/>
                    {/*{*/}
                    {/*this.state.sharesCount ?*/}
                    {/*<TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(6)}}>{sharesCountStr}</TextView>*/}
                    {/*:*/}
                    {/*<TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(6)}}>{'分享'}</TextView>*/}
                    {/*}*/}
                    <TextView style={{fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(6)}}>{'分享'}</TextView>
                </TouchableOpacity>
                {
                    this.state.bShowPop?
                        <ShareModule
                            type={'dynamic'}
                            goBackKey={'Main'}
                            data={this.props.data}
                            titleString={shareTitle}
                            descriptionString={shareDescription}
                            imgUrl={imgUrl}
                            isShow={this.state.bShowPop}
                            bottomArray={['微信', '朋友圈', '链接']}
                            extraData={{
                                merchantCode: this.props.data ? this.props.data.merchantCode : null,
                                codeString: api.d.user ? api.d.user.merchantCode : null,
                                userId: api.d.user ? api.d.user.id : null
                            }}
                            merchantCode={ this.props.data ? this.props.data.merchantCode : null}
                            userId={api.d.user ? api.d.user.id : null}
                            shareCollectFunc={this.shareCollect}
                            cancle={() =>  this.setState({ bShowPop: false })}/>: null
                }
            </View>
        )
    }
}

export default ShareBtnView;
