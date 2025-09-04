"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from "react";
import {
  DeviceEventEmitter,
  Dimensions,
  Image,
  ImageBackground,
  Linking,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-root-toast";
import ButtonSubmit from "../component/ButtonSubmit";
import ImageEditor from "../component/ImageEditor";
import MultiView from "../component/multiview/index";
import ScrollView from "../component/scrollview/index";
import TextInput from "../component/textinput/index";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import api from "../core/api";
import Display from "../core/Display";
import NavView from "../core/NavView";
import storage from "../core/storage";
import styles from "../core/styles";
import UserView from "../core/UserView";
import util from "../core/util";
import * as Username from "../Username";
import MerchantClertImageItem from "./MerchantClertImageItem";

const screenW = Dimensions.get("window").width;
const screenH = Dimensions.get("window").height;
/**
 * 申请名片
 * lhf 2020-05-08 修改
 */
class MerchantClertApply extends NavView {
  constructor(props) {
    super(props);
    let navParams = this.props.navigation.state.params;
    this.data = null;
    this.isManage = false;
    this.bNeedAudit = false; // 是否需要商家审核
    this.go_back_key = null;
    let role = "事业合伙人";
    if (navParams) {
      if (navParams.data) {
        this.data = navParams.data;
        // console.log('申请名片传进来的数据：', this.data)
      }

      if (navParams.isManage) {
        this.isManage = navParams.isManage;
        role = this.isManage ? "企业管理" : "事业合伙人";
      }
      if (navParams.bNeedAudit) {
        this.bNeedAudit = navParams.bNeedAudit;
        this.parentUserId = null;
        if (navParams.parentUserId) {
          this.parentUserId = navParams.parentUserId;
        }
      }

      if (navParams.go_back_key) {
        this.go_back_key = navParams.go_back_key;
      }
    }

    this.localData = null;

    this.state = {
      status: "content",
      city: api.d.city,
      list: [],
      name: api.d.user && api.d.user.nickname ? api.d.user.nickname : "",
      company: "",
      role: role,
      phone: "",
      email: "",
      addr: "",
      headimg: "",
      merchantData: null,
      qq: "",
      wx: "",
      isRefreshing: false,
      localData: null,
      cknum: 0,
      bckbglist: [],
    };
  }

  componentDidMount() {
    if (this.data && api.d.user) {
      api.clerk_apply_check(this.data.code, this.checkSuccess, this.checkError);
      api.merchantInfo(this.data.code, this.loadSuccess, this.checkError);
      api.getstyleall(this.getstyleSuccess, this.getstyleError); //获取名片背景图
    }
  }

  componentWillUnmount() {}

  loadSuccess = (status, resultCode, message, data) => {
    if (data) {
      this.setState({ merchantData: data });
    }
  };
  checkSuccess = (status, resultCode, message, data) => {
    if (data) {
      if (data == 1) {
        // Toast.show("您已经是该企业员工，请勿重复申请！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        util.AlertDialog(
          "提示",
          "您已经是该企业合伙人，请勿重复申请！",
          this.exitView
        );
      } else if (data == 2) {
        // Toast.show("您的名片正在申请中，请勿重复申请！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        util.AlertDialog(
          "提示",
          "您的名片正在申请中，请勿重复申请！",
          this.exitView
        );
      }
    }
  };

  checkError = (status, resultCode, message, data) => {};

  //获取摸板背景图成功
  getstyleSuccess = (status, resultCode, message, data) => {
    try {
      if (data) {
        //背景图列表
        var slist = [];
        for (var i = 0; i < data.length; i++) {
          var d = data[i];
          slist.push(d);
        }
        //获取背景图
        if (slist && slist.length > 0) {
          for (var i = 0; i < slist.length; i++) {
            var itme = slist[i];
            var jsonUrl = itme.jsonUrl;
            if (jsonUrl && jsonUrl.length > 0) {
              for (var z = 0; z < jsonUrl.length; z++) {
                var json = JSON.parse(jsonUrl[z]);
                //商务模板
                if (itme.styleValue == "business") {
                  var clerkskin = json.clerkskin;
                  if (clerkskin && clerkskin.length > 0) {
                    var dataurl = [];
                    for (var u = 0; u < clerkskin.length; u++) {
                      var dataurllist = [];
                      if (u == 0) {
                        dataurllist.isshow = true;
                        dataurllist.url = clerkskin[u];
                      } else {
                        dataurllist.isshow = false;
                        dataurllist.url = clerkskin[u];
                      }
                      dataurllist.id = u;
                      dataurllist.ismenu = itme.styleValue;
                      dataurl.push(dataurllist);
                    }
                    this.setState({ bckbglist: dataurl });
                  }
                }
              }
            }
          }
        }
      }
    } catch (e) {}
  };
  //获取摸板背景图失败
  getstyleError = (status, resultCode, message, data) => {
    this.setState({ status: "content" });
    Toast.show("获取背景图片失败" + message, {
      duration: Toast.durations.SHORT,
      position: Toast.positions.CENTER,
    });
  };

  loadHistory = () => {
    if (this.state.localData) {
      this.setState({
        name: this.state.localData.name ? this.state.localData.name : "",
        role: this.state.localData.role ? this.state.localData.role : "",
        phone: this.state.localData.phone ? this.state.localData.phone : "",
        email: this.state.localData.email ? this.state.localData.email : "",
        headimg: this.state.localData.headimg
          ? this.state.localData.headimg
          : "",
        qq: this.state.localData.qq ? this.state.localData.qq : "",
        wx: this.state.localData.wx ? this.state.localData.wx : "",
      });
      Toast.show("已帮您自动填写最近使用的名片模板，您可根据需要修改！", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
    }
  };

  //保存最近填写的模板，不管保存是否成功都退出
  saveModel = () => {
    let data = {};
    data.name = this.state.name;
    data.role = this.state.role;
    data.phone = this.state.phone;
    data.email = this.state.email;
    data.headimg = this.state.headimg;
    data.qq = this.state.qq;
    data.wx = this.state.wx;
    storage.setItem("clerk_template", JSON.stringify(data), (error) => {
      if (error) {
        if (this.go_back_key) {
          this.props.navigation.goBack(this.go_back_key);
        } else {
          this.exitView();
        }
      } else {
        if (this.go_back_key) {
          this.props.navigation.goBack(this.go_back_key);
        } else {
          this.exitView();
        }
      }
    });
  };

  submitSuccess = (status, resultCode, message, data) => {
    DeviceEventEmitter.emit("MerchantClerkEditContacts");
    //this.saveModel();
    if (this.go_back_key) {
      this.props.navigation.goBack(this.go_back_key);
    } else {
      this.exitView();
    }
    Toast.show("提交名片申请成功！", {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
  };

  submitError = (status, resultCode, message, data) => {
    Toast.show("提交失败," + message, {
      duration: Toast.durations.SHORT,
      position: Toast.positions.BOTTOM,
    });
  };

  submit = () => {
    let param = {};
    if (!this.data) {
      Toast.show("暂无企业信息", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return;
    }
    param.merchantCode = this.data.code;
    if (this.state.name == "") {
      Toast.show("请填写名称", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      }); // 改于2021年7月10日 万康公寓 吴雨村
      return;
      if (api.d.user && api.d.user.nickname) {
        //this.setState({name:api.d.user.name});
        param.name = api.d.user.nickname;
      } else {
        Toast.show("请填写名称", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.BOTTOM,
        });
        return;
      }
    } else if (this.state.name.trim().length == 0) {
      Toast.show("请填写名称", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return;
    } else if (this.state.name && this.state.name.length > 20) {
      Toast.show("名称长度不能超30个字", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return;
    } else {
      param.name = this.state.name;
    }

    if (!this.state.role || this.state.role.trim().length == 0) {
      Toast.show("请填写职位", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return;
    } else if (this.state.role.trim().length > 30) {
      Toast.show("职位长度不能超30个字", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return;
    }
    param.position = this.state.role;

    param.styleType = "business"; //提交时为商务名片

    param.company = Username.merchantName(this.data);
    if (this.state.phone == "") {
      if (api.d.user && api.d.user.phone) {
        param.phone = api.d.user.phone;
      } else {
        Toast.show("请填写手机号码", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.BOTTOM,
        });
        return;
      }
    } else if (this.state.phone && !util.isRealPhone(this.state.phone)) {
      Toast.show("请正确填写手机号码", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.BOTTOM,
      });
      return;
    } else {
      param.phone = this.state.phone;
    }
    param.addr = this.state.merchantData.addr;
    param.email = this.state.email;
    param.wx = this.state.wx;
    param.qq = this.state.qq;
    // 名片背景url bckbglist
    if (this.state.bckbglist && this.state.bckbglist.length > 0) {
      try {
        param.clerkskinUrl = this.state.bckbglist[this.state.cknum].url;
      } catch (e) {
        param.clerkskinUrl = "";
      }
    } else {
      param.clerkskinUrl = "";
    }
    if (this.state.headimg == "" || this.state.headimg == null) {
      if (api.d.user && api.d.user.headimg) {
        //this.setState({headimg:api.toSource(api.d.user.headimg)}) ;
        param.headimg = api.toUrl(api.d.user.headimg);
      } else {
        Toast.show("请上传头像", {
          duration: Toast.durations.SHORT,
          position: Toast.positions.BOTTOM,
        });
        return;
      }
    } else {
      param.headimg = api.toUrl(this.state.headimg);
    }
    // 免审核
    if (this.bNeedAudit && this.parentUserId) {
      param.status = 1;
      param.role = 0;
      param.parentUserId = this.parentUserId;
      param.inviteStatus = 1;
    }
    param.inviteStatus = 2;
    param.role = 1;
    console.log(param);
    api.clerk_apply(param, this.submitSuccess, this.submitError);
  };
  editSave = (key, data) => {
    var s = {};
    s[key] = data;
    this.setState(s);
  };

  openMerchant = () => {};
  //选择背景图
  ckbg = (num) => {
    this.setState({ cknum: num });
  };
  //选择背景类型
  selectItem = (item, row) => {
    if (this.state.bckbglist && this.state.bckbglist.length > 0) {
      var ilist = this.state.bckbglist;
      for (var i = 0; i < this.state.bckbglist.length; i++) {
        if (item.id == this.state.bckbglist[i].id) {
          ilist[i].isshow = true;
        } else {
          ilist[i].isshow = false;
        }
      }
      this.setState({ bckbglist: ilist, cknum: row });
    }
  };
  callPhone = (phone) => {
    if (phone) {
      Linking.canOpenURL("tel:" + phone)
        .then((supported) => {
          if (supported) {
            return Linking.openURL("tel:" + phone);
          }
        })
        .catch((err) => {});
    }
  };

  loadClerkTemplate = () => {
    if (api.d.mineMerchantClerkList && api.d.mineMerchantClerkList.length > 0) {
      var clerk =
        api.d.mineMerchantClerkList[api.d.mineMerchantClerkList.length - 1];
      this.setState({
        name: clerk.name ? clerk.name : "",
        role: clerk.role ? clerk.role : "",
        phone: clerk.phone ? clerk.phone : "",
        email: clerk.email ? clerk.email : "",
        headimg: clerk.headimg ? clerk.headimg : "",
        qq: clerk.qq ? clerk.qq : "",
        wx: clerk.wx ? clerk.wx : "",
      });
      Toast.show("已帮您自动填写最近使用的名片模板，您可根据需要修改！", {
        duration: Toast.durations.SHORT,
        position: Toast.positions.CENTER,
      });
    }
  };

  renderContentView = () => {
    var merchantBg = require("../img/sharePageBg.jpg");
    if (this.data && this.data.bgUrls && this.data.bgUrls.length > 0) {
      merchantBg = api.toSource(this.data.bgUrls[0]);
    }
    // let mName = "";
    // if(this.state.name && this.state.name != ""){
    //     mName = this.state.name;
    // }else if(api.d.user&&api.d.user.name){
    //     mName = api.d.user.name;
    // }
    var role = "职位/部门";
    if (this.state.role && this.state.role != "") {
      role = this.state.role;
    }

    var phone = "";
    if (this.state.phone && this.state.phone != "") {
      phone = this.state.phone;
    } else if (api.d.user && api.d.user.phone) {
      phone = api.d.user.phone;
    }

    var company = "公司名称";
    if (this.data) {
      company = Username.merchantName(this.data);
    }

    var addr = "";
    if (this.state.merchantData && this.state.merchantData.addr) {
      addr = this.state.merchantData.addr;
    }
    var img = "";
    if (this.state.headimg && this.state.headimg != "") {
      img = api.toSource(this.state.headimg);
    } else if (api.d.user && api.d.user.headimg) {
      img = api.toSource(api.d.user.headimg);
    }
    var backgroundImg = require("../img/card/card_01.png");

    var qq = "";
    if (this.state.qq && this.state.qq != "") {
      qq = this.state.qq;
    }
    var wx = "";
    if (this.state.wx && this.state.wx != "") {
      wx = this.state.wx;
    }
    var viewimaelist = [];
    if (this.state.bckbglist && this.state.bckbglist.length > 0) {
      backgroundImg = api.toSource(this.state.bckbglist[this.state.cknum].url);
      for (var i = 0; i < this.state.bckbglist.length; i++) {
        var item = this.state.bckbglist[i];
        viewimaelist.push(
          <View style={{ marginRight: Display.w1(12) }}>
            <MerchantClertImageItem
              onPress={this.selectItem}
              height={50}
              row={i}
              data={item}
              key={"bitem" + i}
            />
          </View>
        );
      }
    }
    return (
      <ScrollView style={[styles.container, { width: Display.w1(375) }]}>
        <View style={{ backgroundColor: "#F8F8F8" }}>
          <View
            style={[
              styles.centerView,
              styles.line,
              styles.flex,
              {
                width: screenW - Display.w1(30),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
              },
            ]}
          >
            <ImageBackground
              style={{
                width: screenW - Display.w1(30),
                height: Display.w1(220),
                marginTop: Display.w1(12),
              }}
              source={backgroundImg}
            >
              <View
                style={[{ width: Display.w1(295), height: Display.w1(220) }]}
              >
                <View
                  style={[
                    styles.line,
                    {
                      height: Display.w1(70),
                      marginLeft: Display.w1(23),
                      marginTop: Display.w1(19),
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.editLine,
                      {
                        width: Display.w1(62),
                        height: Display.w1(62),
                        borderRadius: Display.w1(10),
                        borderStyle: "solid",
                        borderWidth: 2,
                        borderColor: "#ffffff",
                        overflow: "hidden",
                      },
                    ]}
                  >
                    <Image
                      style={{ width: Display.w1(60), height: Display.w1(60) }}
                      source={img}
                    />
                  </View>
                  <View
                    style={[
                      {
                        width: Display.w1(168),
                        height: Display.w1(70),
                        marginLeft: Display.w1(12),
                      },
                    ]}
                  >
                    <TextView
                      ellipsizeMode={"tail"}
                      numberOfLines={1}
                      style={[styles.fontWhite16, styles.flex]}
                    >
                      {this.state.name}
                    </TextView>
                    <TextView
                      ellipsizeMode={"tail"}
                      numberOfLines={1}
                      style={[styles.fontWhite12, styles.flex]}
                    >
                      {role}
                    </TextView>
                  </View>
                </View>
                <View
                  style={[
                    { width: Display.w1(285), marginLeft: Display.w1(23) },
                  ]}
                >
                  <TextView style={[styles.fontWhite12, styles.marginTop12]}>
                    公司：{company}
                  </TextView>
                  <TextView style={[styles.fontWhite12, styles.marginTop12]}>
                    电话：{phone}
                  </TextView>
                  <View style={[styles.line]}>
                    <TextView style={[styles.fontWhite12, styles.marginTop12]}>
                      地址：
                    </TextView>
                    <TextView style={[styles.fontWhite12, styles.marginTop12]}>
                      {addr}
                    </TextView>
                  </View>
                </View>
              </View>
            </ImageBackground>
          </View>
          {/* <TextView style={{
                        color: "#adadad",
                        fontSize: 12,
                        marginTop: Display.w1(28),
                        marginLeft: Display.w1(15)
                    }}>自定义</TextView>
                    <View style={[styles.line, {
                        height: Display.w1(54),
                        marginLeft: Display.w1(15),
                        marginRight: Display.w1(15),
                        marginTop: Display.w1(12),
                        marginBottom: Display.w1(15)
                    }]}>
                        <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
                            {viewimaelist}
                        </ScrollView>
                    </View> */}
        </View>

        <View style={{ margin: Display.w1(15) }}>
          <View
            style={[styles.middle, styles.line, { height: Display.w1(48) }]}
          >
            <View
              style={[styles.middle, styles.line, { height: Display.w1(30) }]}
            >
              <TextView style={{ fontSize: 14, color: "#37424D" }}>
                头像
              </TextView>
            </View>
            <View style={[styles.line, { marginLeft: Display.w1(50) }]}>
              <ImageEditor
                width={Display.w1(36)}
                height={Display.w1(36)}
                showAdd={true}
                showDelete={false}
                imageWidth={36}
                imageHeight={36}
                miniSize={10 * 1024}
                miniWidth={36}
                source={img}
                data="headimg"
                onSave={this.editSave}
                upload={api.uploadFile}
                uploadPath="merchant/clert"
              />
            </View>
          </View>
          <View
            style={{
              backgroundColor: "#eeeeee",
              height: 0.5,
              width: screenW - 30,
            }}
          />
          <View
            style={[styles.middle, styles.line, { height: Display.w1(48) }]}
          >
            <TextView style={{ fontSize: 14, color: "#37424D" }}>姓名</TextView>
            <TextInput
              placeholder="请输入您的姓名"
              placeholderTextColor={"#a0a0a0"}
              onChangeText={(text) => {
                this.setState({ name: text });
              }}
              value={this.state.name}
              maxLength={20}
              style={[
                {
                  textAlign: "left",
                  width: Display.w1(240),
                  marginLeft: Display.w1(50),
                  fontSize: 14,
                  color: "#323232",
                },
              ]}
            />
          </View>
          <View
            style={{
              backgroundColor: "#eeeeee",
              height: 0.5,
              width: screenW - 30,
            }}
          />
          <View
            style={[styles.middle, styles.line, { height: Display.w1(48) }]}
          >
            <TextView style={{ fontSize: 14, color: "#37424D" }}>职位</TextView>
            <TextInput
              placeholder="请输入您的职位"
              placeholderTextColor={"#a0a0a0"}
              onChangeText={(text) => {
                this.setState({ role: text });
              }}
              value={this.state.role}
              maxLength={20}
              style={[
                {
                  textAlign: "left",
                  width: Display.w1(240),
                  marginLeft: Display.w1(50),
                  fontSize: 14,
                  color: "#323232",
                },
              ]}
            />
          </View>
          <View
            style={{
              backgroundColor: "#eeeeee",
              height: 0.5,
              width: screenW - 30,
            }}
          />
          <View
            style={[styles.middle, styles.line, { height: Display.w1(48) }]}
          >
            <TextView style={{ fontSize: 14, color: "#37424D" }}>微信</TextView>
            <TextInput
              placeholder="选填 请输入微信号"
              placeholderTextColor={"#a0a0a0"}
              onChangeText={(text) => {
                this.setState({ wx: text });
              }}
              value={this.state.wx}
              maxLength={30}
              style={[
                {
                  textAlign: "left",
                  width: Display.w1(240),
                  marginLeft: Display.w1(50),
                  fontSize: 14,
                  color: "#323232",
                },
              ]}
            />
          </View>
          <View
            style={{
              backgroundColor: "#eeeeee",
              height: 0.5,
              width: screenW - 30,
            }}
          />
        </View>

        <View
          style={[
            {
              paddingTop: Display.w1(20),
              paddingRight: Display.w1(16),
              paddingLeft: Display.w1(16),
              marginBottom: Display.w1(36),
            },
          ]}
        >
          <ButtonSubmit
            borderColor={global_mainColor.mainColor}
            textColor={"#ffffff"}
            borderWidth={1}
            height={Display.w1(40)}
            borderRadius={20}
            backgroundColor={global_mainColor.mainColor}
            onPress={this.submit}
            label={"提交审核"}
          />
        </View>
      </ScrollView>
    );
  };

  renderView = () => {
    var rightView = null;
    if (api.d.mineMerchantClerkList && api.d.mineMerchantClerkList.length > 0) {
      rightView = (
        <TouchableOpacity
          style={{ padding: Display.w1(6) }}
          onPress={this.loadClerkTemplate}
        >
          <TextView style={[styles.fontNomal16]}>导入模板</TextView>
        </TouchableOpacity>
      );
    }
    return (
      <View style={[styles.container]}>
        <TitleBar
          leftView={this.getBackView()}
          titleView={this.isManage ? "编辑名片" : "申请名片"}
          rightView={rightView}
        />
        <MultiView
          status={this.state.status}
          renderContentView={this.renderContentView}
        />
      </View>
    );
  };

  render() {
    return <UserView view={this.renderView} />;
  }
}

export default MerchantClertApply;
