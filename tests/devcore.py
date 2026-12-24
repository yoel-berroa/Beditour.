import json, pathlib, subprocess, sys, unittest
from unittest.mock import patch
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
import devcore
class DevCore(unittest.TestCase):
    def test_next(self):
        sample=lambda i,p,state,deps=[],blocks=[]:dict(id=i,prioridad=p,estado=state,dependencias=deps,bloqueos=blocks)
        tasks=[sample('A','Alta','Verificada'),sample('B','Crítica','Bloqueada',[],['permiso']),sample('C','Media','Pendiente',['A']),sample('D','Alta','Pendiente',['B'])]
        self.assertEqual('C',devcore.choose(tasks)[1]['id'])
        tasks.append(sample('E','Baja','En pruebas'))
        self.assertEqual('E',devcore.choose(tasks)[0]['id'])
    def test_context_recovery(self):
        devcore.refresh()
        devcore.check()
        active,next_=devcore.choose(devcore.load('TASKS.json'))
        task=active or next_
        self.assertIsNotNone(task)
        mod=next(m for m in devcore.load('PROJECT_MAP.json')['modules'] if m['id']==task['modulo'])
        self.assertTrue((ROOT/mod['documentacion']).is_file())
        self.assertIn(task['id'],(ROOT/'.devcore/START_HERE.md').read_text())
        self.assertIn(task['siguiente_accion'],(ROOT/'.devcore/HANDOFF.md').read_text())
        self.assertTrue((ROOT/'.devcore/DECISIONS.md').is_file())
    def test_historial(self):
        e=devcore.entries()
        self.assertGreater(len(e),20)
        self.assertRegex(e[0][0],r'^\d{4}-\d\d-\d\d')
        self.assertIn(devcore.short(devcore.load('PROJECT_STATE.json')['ultimo_avance'],320),(ROOT/'.devcore/START_HERE.md').read_text())
    def test_snapshot(self):
        with patch.object(devcore.subprocess,'check_output',side_effect=['a'*40+'\n','']):
            s=devcore.snapshot('a'*40)
        self.assertTrue(s['available'])
        self.assertEqual(s['commit'],'a'*40)
        self.assertTrue(s['modules'] and s['tasks'])
        self.assertIsNone(s['metrics']['tokens_reales'])
        with self.assertRaises(AssertionError):devcore.snapshot('invalid')
if __name__=='__main__':unittest.main()
