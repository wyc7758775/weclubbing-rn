#!/bin/sh

\cp ../package.json init/package.json.bak

for dn in `ls init/node_modules`
do
	\cp -rf ../node_modules/$dn/* init/node_modules/$dn/
done
