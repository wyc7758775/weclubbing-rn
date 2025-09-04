import React, {Component} from 'react';

//import hoistNonReactStatic from 'hoist-non-react-statics';

/**
 * 防止销毁组件后还setState导致内存泄露问题
 * @param WrappedComponent
 * @returns {{new(*=): WrapComponent, setState: function(...[*]): void, componentDidMount: function(...[*]): void, componentWillUnmount: function(...[*]): void, prototype: WrapComponent}}
 * @constructor
 */
const WrapComponent = function(WrappedComponent) {

    // 修饰器
    function safes(setState, ctx) {
        return (...args) => {
            if (ctx._isMounted) {
                setState.bind(ctx)(...args);
            }
        }
    }
    function did(didm, ctx) {
        return(...args) => {
            ctx._isMounted = true;
            if(didm){
                didm.call(ctx);
            }
        }
    }
    function will(willu, ctx) {
        return (...args) => {
            ctx._isMounted = false;
            if(willu){
                willu.call(ctx);
            }
        }
    }

    class Wrap extends WrappedComponent{
        constructor(props) {
            super(props);
            // 构造函数里面
            this.setState = safes(this.setState, this);
            this.componentDidMount = did(this.componentDidMount, this)
            this.componentWillUnmount = will(this.componentWillUnmount, this)
        }
    }
    //保留原来对象静态变量
    //hoistNonReactStatic(Wrap,WrappedComponent);

    return Wrap;
};

export default WrapComponent