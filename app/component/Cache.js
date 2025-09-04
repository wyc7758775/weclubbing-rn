/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {Platform, CameraRoll} from "react-native";

import storage from "../core/storage";
import util from "../core/util";
import Toast from "react-native-root-toast";

class Cache extends PureComponent<{}> {

    constructor(props) {
        super(props);

        this.cacheKey = 'cache';
        this.cacheExt = null;

        this.realUri = null;
        this.errorCounter = 0;
        this.errorCounterMax = this.props.errorCounter;
        if(!this.errorCounterMax){
            this.errorCounterMax = 6;
        }
        var s = {};
        s["status"] = "content";
        s[this.cacheKey] = null;
        s["bLoadError"] = false;
        s["loadStatus"] = "loading";
        this.state = s;

        //记录数据源
        this.sourceOld = this.props.source;
    }

    static defaultProps = {
        errorCounter:6,
        source:null,
        onShow:null,
    }

    props : {
        errorCounter:PropTypes.number,
        source:any,
        onShow:PropTypes.func,
    };

    componentDidMount() {
        if( this.cacheExt != '.png' || this.props.zoomable){
            this.cache(this.props.source);
        }
    }

    componentWillReceiveProps(nextProps) {
        this.errorCounter = 0;

        //判断数据源是否改变，改变则重置cacheKey
        if (this.sourceOld && nextProps.source && (this.sourceOld.uri !== nextProps.source.uri)) {
            this.cacheKey = 'cache';
            this.sourceOld = nextProps.source
        }
        if( this.cacheExt != '.png' || this.props.zoomable){
            this.cache(nextProps.source);
        }
    }

    componentWillUnmount() {
        this.unmount = true;
        this.timer && clearTimeout(this.timer);
    }

    uri = (src) => {
        var s = src ? src : (this.props ? this.props.source : null);
        if(s && s.uri){
            var ui = s.uri;
            if(this.realUri){
                ui = this.realUri;
            }
            if(this.uriCache){
                ui = this.uriCache(ui);
            }
            return ui;
        }
        return null;
    };

    pathReset = (p) =>{
        p = p.replace(/:\/\//g,"/");
        p = p.replace(/\/\//g,"/");
        p = p.replace(/:/g,"/");
        p = p.replace(/\./g,"/");
        p = encodeURIComponent(p);
        p = p.replace(/%2F/g,"/");
        p = p.replace(/%/g,"");
        return p;
    };

    path = (src) => {

        var extAppend = "cache";

        if(Platform.OS === 'ios'){
            if(util.isVideo(src)) {
                extAppend = "";
            } else if(util.isImage(src)) {
                extAppend = "";
            } else {
                if(this.cacheExt){
                    extAppend = this.cacheExt;
                }
            }
        }

        var ext = extAppend;

        var s = src;
        var si = s.lastIndexOf("?");
        if(si > 0){
            s = s.substr(si) + "/" + s.substr(0,si);
        }
        var d = s;

        if(util.isVideo(s) || util.isImage(s)){
            var index = s.lastIndexOf(".");
            d = s.substr(0,index);
            ext = s.substr(index) + extAppend;
        }
        return storage.cache + "/" + this.pathReset(d) + ext;
    };

    loadNext = (error, timeout = 1000) => {
        this.timer && clearTimeout(this.timer);
        this.timer = setTimeout(() => {this.reload(error);}, timeout);
    };

    reload = (error) => {
        this.timer && clearTimeout(this.timer);
        if(error && this.errorCounter < this.errorCounterMax){
            this.errorCounter = this.errorCounter + 1;
        }
        if(this.errorCounter < this.errorCounterMax){
            this.cache(this.props.source);
        } else {
            if(this.onErrorNext && this.onErrorNext()){
                this.cache(this.props.source);
            } else {
                var s = {};
                s[this.cacheKey] = null;
                this.setState(s);
            }
        }
    };

    error = (e) => {

        if(e && e.error && e.error.what == 1 && e.error.extra == -2147483648){
            if(this.onErrorFormat){
                if(this.onErrorFormat(e)){
                    return;
                }
            }
        }

        let uri = this.uri();
        if(uri != null && uri.startsWith("file://")){
            var p = this.path(uri);
            var bak = p + ".bak";
            storage.createFile(bak)
                .then((res) => {
                    this.loadNext(true);
                })
                .catch((err) => {
                    this.loadNext(true);
                });
        } else {
            this.loadNext(true);
        }
    };

    bakf = (url, p, b) => {
        storage.createFile(b, url).then(
            (res) =>{
                this.download(url, p, b);
            }
        )
        .catch((err) => {
            this.loadNext(false);
        });
    };

    bak = (url, p, b) => {
        let d = b.substr(0, b.lastIndexOf("/"));
        if(!d.endsWith("/")){
            d = d + "/";
        }
        storage.exists(d)
            .then((has) => {
                if(has){
                    this.bakf(url, p, b);
                } else {
                    storage.mkdir(d).then(
                        () =>{
                            this.bakf(url, p, b);
                        }
                    )
                    .catch((err) => {
                        this.loadNext(false);
                    });
                }
            })
            .catch((err) => {
                this.bakf(url, p, b);
            });
    };

    check = (url, p) => {
        if(!this.unmount && this.state.status != "loading"){
            this.setState({status: "loading"});
        }
        var bak = p + ".bak";
        storage.exists(bak).then((has) => {
            if(has){
                this.download(url, p, bak);
            } else {
                this.bak(url, p, bak);
            }
        }).catch((err) => {
            this.bak(url, p, bak);
        });
    };

    download = (url, p, bak) => {
        var nurl = this.downloadReset ? this.downloadReset(url) : url;
        storage.download(nurl, p)
            .then((res) => {
                if(res && res.respInfo){
                    if(res.respInfo.status == 200) {
                        storage.unlink(bak).then(() => {
                            this.loadNext(false);
                        }).catch((err) => {
                            this.loadNext(false);
                        });
                    } else {
                        this.loadNext(true);
                    }
                } else {
                    this.loadNext(true);
                }
            })
            .catch((err) => {
                this.loadNext(true);
            });
    };

    show = (uri) => {
        var s = {};
        s["status"] = "content";
        s[this.cacheKey] = {uri:uri};
        this.setState(s);
        if(this.props.onShow){
            this.props.onShow();
        }
    }

    cache = (src) => {
        if(src != null && src.uri && src.uri.length > 0){
            var url = this.uri(src);
            var local = storage.getLocal(url);
            if(local){
                if(!this.unmount){
                    this.errorCounter = 0;
                    var uri = local;
                    if(!uri.startsWith("file://")){
                        uri = "file://" + uri;
                    }
                    this.show(uri);
                }
            } else {
                var p = this.path(url);
                storage.exists(p).then((has) => {
                    if(has){
                        storage.exists(p + ".bak").then((hasb) => {
                            if(hasb){
                                this.check(url, p);
                            } else {
                                if(!this.unmount){
                                    this.errorCounter = 0;
                                    this.show("file://" + p);
                                }
                            }
                        }).catch((err) => {
                            this.check(url, p);
                        });
                    } else {
                        this.check(url, p);
                    }
                }).catch((err) => {
                    this.check(url, p);
                });
            }
        } else {
            if(!this.unmount){
                var s = {};
                s["status"] = "content";
                s[this.cacheKey] = null;
                this.setState(s);
            }
        }
    };

    local = () => {
        let uri = null;
        let s = this.state[this.cacheKey];
        if(s && s.uri && s.uri.startsWith("file://")){
            uri = s.uri;
        }
        return uri;
    }

    saveLocal = () =>{
        util.testStoragePermissions(this.saveImageCheck);
    }


    saveImageCheck = (url) => {
        CameraRoll.saveToCameraRoll(url).then(function(result) {
            Toast.show('已保存至相册', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            storage.unlink(url);
        }).catch(function(error) {
            Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    };

    save = () =>{
        let s = this.state[this.cacheKey];
        if(s && s.uri){
            let uri = s.uri;
            if(Platform.OS === "android"){
                uri = uri.replace("file://","");
                let nuri = uri;
                if(nuri.endsWith("cache")){
                    nuri = nuri.substr(0, nuri.length - 5);
                }
                storage.cp(uri, nuri).then((result) => {
                    this.saveLocal(nuri);
                }).catch((err) => {
                    Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
            } else {
                this.saveLocal(uri);
            }
        }
    }

}
export default Cache;