import {
    Dimensions,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import styles from "../../../../../core/styles";
import Display from "../../../../../core/Display";
import TextView from "../../../../../component/TextView";
import PropTypes from "prop-types";
import ImageEditor
    from "../../../../../component/ImageEditor";
import api
    from "../../../../../core/api";
import TextInput
    from "../../../../../component/textinput";
import util
    from "../../../../../core/util";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class CoverTitle extends PureComponent {

    constructor(props) {
        super(props);

        const { roomDetailsData, merchantData } = this.props;

        var promptTitle = '历史';
        var name = '';
        var auditUrl = '';
        var bgUrl = '';
        var imageTitle = '历史';

        if (!roomDetailsData || !merchantData) {
            return null;
        }

        if (roomDetailsData && merchantData) {

            name = roomDetailsData.description && roomDetailsData.description != '未设置' ? roomDetailsData.description : roomDetailsData.title ? roomDetailsData.title : '';
            if (name == '' && merchantData.name && merchantData.name != null && merchantData.name != undefined) {
                name = merchantData.name;
                promptTitle = '企业';
            }

            bgUrl = roomDetailsData.bgUrl && roomDetailsData.bgUrl != '' ? roomDetailsData.bgUrl : '';
            if (bgUrl == '' && merchantData.headimg && merchantData.headimg != null && merchantData.headimg != undefined) {
                bgUrl = merchantData.headimg;
                imageTitle = '企业';
            }

            if (roomDetailsData.auditUrl && roomDetailsData.auditUrl != '') {
                auditUrl = roomDetailsData.auditUrl;
            }
        }
        this.state = {
            status:"content",
            bgUrl:bgUrl,
            trialImg:'',
            liveTitle:name,
            auditUrl:auditUrl,
            promptTitle:promptTitle,
            imageTitle:imageTitle,
            frequent:false,
            reviewStatus:0,
            auditStatus:roomDetailsData.auditStatus
        };
    }

    componentDidMount() {}


    editSave = (key, data)=>{
        const { changeCllback } = this.props;
        if (data){
            this.setState({bgUrl:data,auditUrl:data,auditStatus:1});
            if (changeCllback){
                changeCllback({bgUrl:data,liveTitle:this.state.liveTitle});
            }
        }
    };

    changeText = (content) => {
        const { changeCllback } = this.props;
        if (content && content != '' && content != undefined && content != null) {
            this.setState({liveTitle:content});
            if (changeCllback){
                changeCllback({bgUrl:this.state.bgUrl,liveTitle:content});
            }
        }else {
            this.setState({liveTitle:''});
        }
    }

    render() {
        const { roomDetailsData } = this.props;
        if (!roomDetailsData || !this.state) {
            return null;
        }
        let cuW = screenW;
        let cuH = screenW * 4 / 3;
        let showImage = '';
        let liveTitle = this.state && this.state.liveTitle && this.state.liveTitle != '' ? this.state.liveTitle : '';
        if (roomDetailsData && this.state) {
            if (roomDetailsData.bgStatus != 2 && this.state.bgUrl) {
                showImage = this.state.bgUrl;
            } else {
                if (this.state.auditUrl) {
                    showImage = this.state.auditUrl;
                }
            }
        }
        return (
            <View style={[{width: screenW, paddingLeft: Display.w1(54), paddingRight: Display.w1(54), marginTop: Display.w1(11)}]}>
                <View style={[styles.line]}>
                    <View style={[styles.middle,{width: Display.w1(88), marginTop: 12}]}>
                        <ImageEditor width={Display.w1(88)} height={Display.w1(88)} showAdd={true} showDelete={false}
                                     source={api.toSource(showImage)} data="headimg"
                                     onSave={this.editSave} upload={api.uploadFile}
                                     borderRadius={8}
                                     miniSize={10*1024}
                                     miniWidth={300}
                                     uploadPath="merchant/bgUrl"
                                     imageWidth={Display.w(cuW)}
                                     imageHeight={Display.w(cuH)}
                        />
                    </View>
                    <TextInput onChangeText={this.changeText}
                               placeholder="在这里输入新标题噢..."
                               placeholderTextColor={"#ffffff"}
                               style={{
                                   marginLeft:Display.w1(16),
                                   marginTop:Display.w1(8),
                                   width:Display.w1(160),
                                   color:'#ffffff'
                               }}
                               blurOnSubmit={true}
                               returnKeyType ='done'
                               value={liveTitle}
                               maxLength={10}
                    />
                </View>
                <View style={[styles.middle, {width: Display.w1(88), marginTop: 12}]}>
                    {
                        this.state.auditStatus == 2 ?
                            <View style={[styles.center]}>
                                <Image style={{width: Display.w1(74), height: Display.w1(16),zIndex: 2}}
                                       source={require("../../../../image/beRejected.png")}/>
                            </View> : null
                    }
                    {
                        this.state.auditStatus == 0 ?
                            <View style={[styles.center]}>
                                <Image style={{width: Display.w1(54), height: Display.w1(16),zIndex: 2}}
                                       source={require("../../../../image/reviewing.png")}/>
                            </View> : null
                    }
                </View>
            </View>
        );
    }
}

CoverTitle.propTypes = {
    exitOnPress: PropTypes.func,
    merchantData: PropTypes.object,
    roomDetailsData: PropTypes.object,
    changeCllback: PropTypes.func,
}

CoverTitle.defaultProps = {
    exitOnPress: null,
    merchantData: null,
    roomDetailsData: null,
    changeCllback: null,
}
