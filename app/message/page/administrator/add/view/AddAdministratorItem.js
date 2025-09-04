import {
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../../../core/NavView";
import Toast from "react-native-root-toast";
import api from "../../../../../core/api";
import styles from "../../../../../core/styles";
import Display from "../../../../../core/Display";
import constant from "../../../../../core/constant";
import ImageCache from "../../../../../component/ImageCache";
import TextView from "../../../../../component/TextView";
import React from "react";

const RNFS = require('react-native-fs');
const screenW = Dimensions.get('window').width;
export default class AddAdministratorItem extends NavView {

    constructor(props) {
        super(props);
        this.inside = true;
        this.state = {
            selected:this.props.allSelected,
        };
    }

    static defaultProps = {
        data:null,
        state:null,
        type:'',
        groupData:{},
        index:null,
        areArr:[],
        imageArr:[],
        showbutton:false,
        dataSource:null,
        allSelected:false,
        selected:false,
        onPressSelectEdit:null,
        selectedIndex:0,
    };

    props : {
        data:any,
        state:any,
        showbutton:any,
        imageArr:any,
        dataSource:any,
        groupData:any,
        allSelected:any,
        index:any,
        areArr:any,
        type:any,
        selected:PropTypes.bool,
        onPressSelectEdit:any,
        selectedIndex:PropTypes.number,
    };

    componentDidMount(){

    }

    componentWillUnmount(){

    }

    componentWillReceiveProps(nextProps) {
        // let selected = nextProps.allSelected;
        // this.setState({ selected: selected });
    }

    _chatNameClick =()=> {
        if (this.props.onPressSelectEdit) {
            this.props.onPressSelectEdit();
        }
        // const { onPress } = this.props;
        // let  selected =! this.state.selected;
        // this.setState({selected:selected});
        // onPress();
    }

    DoNotChoose =()=> {
        Toast.show('该成员已在群组中，不可选', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    // gotoChatPage = () => {
    //
    //     MessageModules.RNOpenOneVC(api.d.user.id);
    // }

    render() {

        const { selectedIndex, index } = this.props;

        if (this.props.data == null && this.props.data == undefined){
            return null;
        }

        let cardJson = this.props.data;
        let headimg  = '';
        headimg = cardJson.headimg ? cardJson.headimg : 'https://ss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3730821670,510701542&fm=26&gp=0.jpg';
        let intBool = true;
        let dirs = '../img/icon/personTab_grap.png';
        let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalDirectoryPath;
        for(let i = 0;i < this.props.imageArr.length; i++){
            let imageData = this.props.imageArr[i];
            if (this.props.groupData.type == 1){
                if (cardJson.userId == imageData.userId && cardJson.merchantCode == imageData.merchantCode) {
                    intBool = false;
                    dirs =  'file://' + `${rootDir}/head` + '/' + imageData.imageName;
                }
            }else {
                if (cardJson.userId == imageData.userId && imageData.groupId == this.props.groupData.groupId) {
                    intBool = false;
                    dirs =  'file://' + `${rootDir}/groupmember` + '/' + imageData.imageName;
                }
            }

        }

        if (this.props.areArr.length > 0) {
            let at = true;
            for(let i = 0;i < this.props.areArr.length; i++){
                let uidata = this.props.areArr[i];
                if (this.props.data.userId == uidata) {
                    at = false;
                }
            }
            this.inside = at;
        }

        if (this.props.type == 'check'){
            if (this.props.data.userId == api.d.user.id) {
                this.inside = false;
            }
        }
        return(
            <TouchableOpacity
                activeOpacity={1}
                style={[styles.line,styles.middle,{
                    height: Display.w1(56),
                    width: constant.WINDOW.width,
                    paddingLeft: 10,
                    paddingRight: 10,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,
                }]}
                onPress={()=> {
                    if (cardJson.isAdmin) {
                        Toast.show('该成员已是管理员', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    } else {
                        this._chatNameClick(cardJson)
                    }
                }}>
                <View style={[{marginLeft:Display.w1(10)}]}>
                    {
                        intBool ?
                            <ImageCache thumbnailRatio={0.6} width={Display.w1(32)} height={Display.w1(32)} borderRadius={Display.w1(6)} source={api.toSource(cardJson.headimg?cardJson.headimg:headimg)} />
                            :
                            <ImageCache width={Display.w1(32)} height={Display.w1(32)} source={dirs} borderRadius={6}/>
                    }
                </View>
                <View style={[styles.line, {marginLeft: Display.w1(16)}]}>
                    <View>
                        <TextView style={{color:"#323232", fontSize:16}}>{cardJson.name ?cardJson.name : cardJson.nickname}</TextView>
                    </View>
                    {
                        cardJson.isAdmin ?
                            <View style={[styles.centerView,{marginLeft: 5,backgroundColor: '#f1f9ff',borderRadius: 7, paddingLeft:4, paddingRight:4,paddingTop: 1,paddingBottom: 1}]}>
                                <TextView style={[{fontSize:10,color:global_mainColor.mainColor}]} numberOfLines={1}>{'管理员'}</TextView>
                            </View> : null
                    }
                    {
                        cardJson.isOwner ?
                            <View style={[styles.centerView,{marginLeft: 5,backgroundColor: '#f1f9ff',borderRadius: 7, paddingLeft:4, paddingRight:4,paddingTop: 1,paddingBottom: 1}]}>
                                <TextView style={[{fontSize:10,color:'#ffb675'}]} numberOfLines={1}>{'群主'}</TextView>
                            </View> : null
                    }
                </View>
                <View style={styles.flex}/>
                <View style={{marginRight: Display.w1(10)}}>
                    {
                        index == selectedIndex &&  !cardJson.isAdmin && api.d.user && cardJson.userId != api.d.user.id ?
                            <View >
                                <Image source={require('../../../../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                            </View> : null
                    }
                </View>
            </TouchableOpacity>
        );
    }

}
