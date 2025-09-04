import {
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import PropTypes, {func} from "prop-types";
import api from "../../../../core/api";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import ImageCache from "../../../../component/ImageCache";
import TextView from "../../../../component/TextView";
import constant from "../../../../core/constant";

class MoreGroupMemberItem extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {

        };
    }

    componentDidMount() {
        const { itemIndex } = this.props;

        let time = 800;
        if(itemIndex){
            if(itemIndex % 2 == 1){
                time = 1300;
            }
        }
        //延迟加载图片
        this.timer = setTimeout(()=>{
            this.setState({bSImage:true});
        },time)
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    static defaultProps = {
        data:null,
        itemIndex:0,
        openChatImage:null,
        bSImage:false,
    };

    props : {
        data:any,
        openChatImage:PropTypes.func,
        itemIndex:PropTypes.number,
        bSImage:PropTypes.bool,
    }

    render() {

        const { openChatImage, itemIndex } = this.props;

        let data = this.props.data;
        if (!data && data == null && data == undefined){
            return  null;
        }
        let memberName = '';
        let headimg = '';
        try{
            headimg = data.headimg ?  data.headimg : '';
            memberName = data && data.name ? data.name : data && data.nickname ? data.nickname : '';
        }catch(e){}

        return(
            <TouchableOpacity key={'i'+itemIndex} onPress={()=>{openChatImage(data)}} style={[styles.centerView,{width:constant.WINDOW.width / 5,height:Display.w1(80)}]}>
                <View style={[styles.centerView]}>
                    {
                        headimg != '' && this.state.bSImage ?
                            <ImageCache thumbnailRatio={1.2}
                                        width={Display.w1(50)}
                                        height={Display.w1(50)}
                                        borderRadius={Display.w1(6)}
                                        source={api.toSource(headimg)}/> : null
                    }
                    <View style={[styles.centerView,{maxWidth:Display.w1(50),marginTop: 6}]}>
                        <TextView style={{color:"#808080", fontSize:11}} numberOfLines={1}>{memberName}</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}

export default MoreGroupMemberItem;
